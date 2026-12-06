import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import ts from 'typescript';

// Exercise local TSX with the installed React runtime, while replacing only
// framework/network boundaries supplied by each test.
export function loadTsx(relativePath, stubs = {}) {
  const root = path.resolve(import.meta.dirname, '../..');
  const cache = new Map();
  function load(filename) {
    if (cache.has(filename)) return cache.get(filename).exports;
    const loadedModule = { exports: {} };
    cache.set(filename, loadedModule);
    const require = createRequire(filename);
    function resolve(specifier) {
      if (Object.hasOwn(stubs, specifier)) return stubs[specifier];
      if (!specifier.startsWith('@/') && !specifier.startsWith('.')) return require(specifier);
      const base = specifier.startsWith('@/') ? path.join(root, specifier.slice(2)) : path.resolve(path.dirname(filename), specifier);
      const local = [base, `${base}.tsx`, `${base}.ts`, `${base}/index.tsx`, `${base}/index.ts`].find(candidate => existsSync(candidate));
      if (!local) throw new Error(`Cannot resolve ${specifier} from ${filename}`);
      return load(local);
    }
    const { outputText } = ts.transpileModule(readFileSync(filename, 'utf8'), {
      fileName: filename,
      compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    });
    new Function('require', 'module', 'exports', outputText)(resolve, loadedModule, loadedModule.exports);
    return loadedModule.exports;
  }
  return load(path.join(root, relativePath));
}
