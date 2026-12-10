import { execFileSync } from 'node:child_process';
import { copyFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'public', 'wasm');
const go = process.env.COREKIT_GO || 'go';
const goRoot = execFileSync(go, ['env', 'GOROOT'], { cwd: root, encoding: 'utf8' }).trim();
await mkdir(output, { recursive: true });
execFileSync(go, ['build', '-trimpath', '-ldflags=-s -w', '-o', join(output, 'cart.wasm'), './go/cartwasm'], {
  cwd: root, env: { ...process.env, GOOS: 'js', GOARCH: 'wasm' }, stdio: 'inherit',
});
await copyFile(join(goRoot, 'lib', 'wasm', 'wasm_exec.js'), join(output, 'wasm_exec.js'));
