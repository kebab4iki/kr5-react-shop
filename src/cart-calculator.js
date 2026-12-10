import { assetUrl } from './shop';

let calculator;
let runtime;

function loadRuntime() {
  if (!runtime) {
    runtime = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = assetUrl('wasm/wasm_exec.js');
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        reject(new Error('Не удалось загрузить среду Go'));
      };
      document.head.append(script);
    }).catch((error) => {
      runtime = undefined;
      throw error;
    });
  }
  return runtime;
}

async function loadCalculator() {
  const [response] = await Promise.all([fetch(assetUrl('wasm/cart.wasm')), loadRuntime()]);
  if (!response.ok) throw new Error('Не удалось загрузить калькулятор');
  const go = new globalThis.Go();
  const { instance } = await WebAssembly.instantiate(await response.arrayBuffer(), go.importObject);
  const running = go.run(instance);
  const calculate = globalThis.corekitCalculateCart;
  if (typeof calculate !== 'function') {
    await running;
    throw new Error('Калькулятор Go не запустился');
  }
  running.catch(console.error);
  return calculate;
}

export async function calculateCart(lines, delivery, promoCode = '') {
  calculator ??= loadCalculator().catch((error) => {
    calculator = undefined;
    throw error;
  });
  const calculate = await calculator;
  const totals = calculate(lines, delivery, promoCode);
  if (totals.error) throw new Error(totals.error);
  return totals;
}
