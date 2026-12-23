// Локальный запуск тех же .gs, что и в Apps Script. Только встроенные модули Node.js.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createContext, runInContext } from 'node:vm';

export function loadModules() {
  const context = createContext({ console });
  const files = [
    'scripts/moysklad_import.gs', 'scripts/onec_import.gs',
    'scripts/reconciliation.gs', 'scripts/payments.gs',
    'scripts/anomalies.gs', 'scripts/telegram_report.gs', 'sample-data/example.gs'
  ];
  for (const filename of files) {
    const code = readFileSync(new URL(filename, import.meta.url), 'utf8');
    runInContext(code, context, { filename });
  }
  return context;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  loadModules().runExample();
}
