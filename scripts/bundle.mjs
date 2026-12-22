import { readFileSync } from 'node:fs';
import config from '../config.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

// Only explicitly listed assets are served to the browser.
const assets = {
  '/': read('public/index.html'),
  '/js/app.js': read('public/js/app.js'),
  '/css/style.css': read('public/css/style.css')
};
const names = [
  'seed', 'lib/store', 'lib/orders', 'lib/pricing', 'lib/tax', 'lib/coupons',
  'lib/dates', 'lib/inventory', 'lib/invoice', 'lib/ledger', 'lib/reports',
  'routes/products', 'routes/orders', 'routes/customers', 'routes/reports'
];
const modules = names.map(name =>
  'factories[' + JSON.stringify(name) + '] = function(require,module,exports){\n' +
  read(name + '.js') + '\n};'
).join('\n');

export const source = 'const assets=' + JSON.stringify(assets) +
  ';\nconst config=' + JSON.stringify(config) + ';\n' +
  read('worker.template.mjs').replace('/* MODULES */', () => modules);
