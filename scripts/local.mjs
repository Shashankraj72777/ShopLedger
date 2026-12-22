import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {source} from './bundle.mjs';

const {default: app} = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));

// Provide the subset of D1 used by the Worker without a disk database.
export function localApp() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../drizzle/0000_shops.sql', import.meta.url), 'utf8'));
  const DB = {
    prepare(query) {
      const statement = db.prepare(query);
      return {
        bind(...args) {
          return {
            first: () => statement.get(...args),
            run: () => ({meta: statement.run(...args)})
          };
        }
      };
    }
  };
  return request => app.fetch(request, {DB});
}
