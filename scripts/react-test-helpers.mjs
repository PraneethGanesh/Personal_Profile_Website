import { JSDOM } from 'jsdom';
import ts from 'typescript';
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { url: 'http://localhost:4200' });
for (const key of ['window', 'document', 'HTMLElement', 'HTMLInputElement', 'HTMLTextAreaElement', 'Event', 'MouseEvent', 'KeyboardEvent', 'localStorage']) {
  globalThis[key] = dom.window[key];
}
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: dom.window.navigator });
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.__CONTACT_API_URL__ = 'http://localhost:8080';
window.matchMedia = query => ({ matches: query.includes('reduced-motion'), media: query, addEventListener() {}, removeEventListener() {} });

const output = new URL(`../verification-output/react-${process.pid}/`, import.meta.url);
async function compile(directory = '') {
  const sourceDir = new URL(`../src/${directory}`, import.meta.url);
  for (const entry of await readdir(sourceDir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (entry.name !== 'app' && entry.name !== 'environments') await compile(`${directory}${entry.name}/`);
    } else if (/\.tsx?$/.test(entry.name) && !entry.name.endsWith('.d.ts') && entry.name !== 'main.tsx') {
      const source = await readFile(new URL(entry.name, sourceDir), 'utf8');
      const code = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText
        .replace(/(from\s+['"])(\.[^'"]+)(['"])/g, '$1$2.js$3');
      await mkdir(new URL(directory, output), { recursive: true });
      await writeFile(new URL(`${directory}${entry.name.replace(/\.tsx?$/, '.js')}`, output), code);
    }
  }
}
await compile();
export const { act, createElement } = await import('react');
const { createRoot } = await import('react-dom/client');
export const loadComponent = async name => (await import(new URL(`components/${name}.js`, output)))[name];
export const loadApp = async () => (await import(new URL('App.js', output))).App;
export async function mount(Component, props) {
  const root = createRoot(document.getElementById('root'));
  await act(async () => root.render(createElement(Component, props)));
  return async () => { await act(async () => root.unmount()); };
}
export const find = selector => document.querySelector(selector);
export async function input(selector, value) {
  const element = find(selector);
  const prototype = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  await act(async () => {
    Object.getOwnPropertyDescriptor(prototype, 'value').set.call(element, value);
    element.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
export async function click(selector) { await act(async () => find(selector).click()); }
export async function submit() {
  await act(async () => find('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
}
