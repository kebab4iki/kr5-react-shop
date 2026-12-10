const sessionKey = 'corekit.kr5.session';
const passwordIterations = 600_000;
let database;

function openDatabase() {
  if (!database) {
    database = new Promise((resolve, reject) => {
      const request = indexedDB.open('corekit-kr5', 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        const accounts = db.createObjectStore('accounts', { keyPath: 'id' });
        accounts.createIndex('email', 'email', { unique: true });
        const orders = db.createObjectStore('orders', { keyPath: 'id' });
        orders.createIndex('account', 'accountId');
        const reviews = db.createObjectStore('reviews', { keyPath: ['productId', 'accountId'] });
        reviews.createIndex('product', 'productId');
      };
      request.onsuccess = () => {
        const connection = request.result;
        connection.onversionchange = () => {
          connection.close();
          database = undefined;
        };
        resolve(connection);
      };
      request.onerror = () => reject(request.error);
    }).catch((error) => {
      database = undefined;
      throw error;
    });
  }
  return database;
}

async function run(storeName, mode, action) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, mode);
    const request = action(transaction.objectStore(storeName));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = () => reject(request.error ?? transaction.error);
  });
}

async function derivePassword(password, salt, iterations) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256);
  return new Uint8Array(bits);
}

function visibleAccount({
  id, name, email, lastName = '', middleName = '', phone = '', birthday = '', gender = '', address = '', avatar = '',
}) {
  return { id, name, email, lastName, middleName, phone, birthday, gender, address, avatar };
}

export function fullName(account) {
  return [account.name, account.middleName, account.lastName].filter(Boolean).join(' ');
}

export async function updateAccount(id, fields) {
  const { name, lastName, middleName, email, phone, birthday, gender, address, avatar } = fields;
  const profile = {
    name: name.trim(), lastName: lastName.trim(), middleName: middleName.trim(),
    email: email.trim().toLowerCase(), phone: phone.trim(), birthday, address: address.trim(), avatar,
    gender: gender === 'male' || gender === 'female' ? gender : '',
  };
  if (!profile.name) throw new Error('Введите имя.');

  let updated;
  try {
    await run('accounts', 'readwrite', (store) => {
      const request = store.get(id);
      request.onsuccess = () => {
        if (!request.result) return;
        updated = { ...request.result, ...profile };
        store.put(updated);
      };
      return request;
    });
  } catch (error) {
    if (error?.name === 'ConstraintError') throw new Error('Профиль с такой почтой уже есть в этом браузере.');
    throw error;
  }
  if (!updated) throw new Error('Не удалось сохранить данные профиля.');
  return visibleAccount(updated);
}

export async function register({ name, email, password }) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const account = {
    id: crypto.randomUUID(), name: name.trim(), email: email.trim().toLowerCase(),
    salt, iterations: passwordIterations, passwordHash: await derivePassword(password, salt, passwordIterations),
  };
  if (!account.name) throw new Error('Введите имя.');
  try {
    await run('accounts', 'readwrite', (store) => store.add(account));
  } catch (error) {
    if (error?.name === 'ConstraintError') throw new Error('Профиль с такой почтой уже есть в этом браузере.');
    throw error;
  }
  return visibleAccount(account);
}

export async function authenticate({ email, password }) {
  const account = await run('accounts', 'readonly', (store) => store.index('email').get(email.trim().toLowerCase()));
  if (account) {
    const given = await derivePassword(password, account.salt, account.iterations);
    if (given.every((byte, index) => byte === account.passwordHash[index])) return visibleAccount(account);
  }
  throw new Error('Неверная почта или пароль.');
}

export async function loadSession() {
  const id = sessionStorage.getItem(sessionKey);
  if (!id) return null;
  const account = await run('accounts', 'readonly', (store) => store.get(id));
  return account ? visibleAccount(account) : null;
}

export function saveSession(account) {
  if (account) sessionStorage.setItem(sessionKey, account.id);
  else sessionStorage.removeItem(sessionKey);
}

export function saveOrder(order) {
  return run('orders', 'readwrite', (store) => store.add(order));
}

export function listOrders(accountId) {
  return run('orders', 'readonly', (store) => store.index('account').getAll(accountId));
}

export function listReviews(productId) {
  return run('reviews', 'readonly', (store) => store.index('product').getAll(productId));
}

export function saveReview(review) {
  return run('reviews', 'readwrite', (store) => store.put(review));
}

export function removeReview(productId, accountId) {
  return run('reviews', 'readwrite', (store) => store.delete([productId, accountId]));
}
