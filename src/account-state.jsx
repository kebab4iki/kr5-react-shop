import { createContext, useContext, useEffect, useState } from 'react';
import { authenticate, loadSession, register, saveSession } from './account-data';

const AccountContext = createContext(null);

export function AccountProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [accountReady, setAccountReady] = useState(false);

  useEffect(() => {
    let active = true;
    loadSession()
      .then((profile) => { if (active) setAccount(profile); })
      .catch(() => { if (active) setAccount(null); })
      .finally(() => { if (active) setAccountReady(true); });
    return () => { active = false; };
  }, []);

  async function signIn(fields, creating) {
    const profile = await (creating ? register(fields) : authenticate(fields));
    saveSession(profile);
    setAccount(profile);
  }

  function signOut() {
    saveSession(null);
    setAccount(null);
  }

  return (
    <AccountContext.Provider value={{ account, accountReady, signIn, signOut }}>
      {children}
    </AccountContext.Provider>
  );
}

export function useAccount() {
  return useContext(AccountContext);
}
