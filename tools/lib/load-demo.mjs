// Nạp các script của bản demo (IIFE gán vào window) vào một ngữ cảnh Node để test và kiểm tra dữ liệu.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

export const DEMO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../thang-nghiem-public-demo');

export function loadDemoScripts(files) {
  const window = {};
  const context = vm.createContext({ window, URLSearchParams, Intl, console });
  for (const file of files) {
    vm.runInContext(readFileSync(path.join(DEMO_ROOT, file), 'utf8'), context, { filename: file });
  }
  return window;
}
