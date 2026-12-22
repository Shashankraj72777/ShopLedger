import {mkdirSync, writeFileSync} from 'node:fs';
import {source} from './bundle.mjs';
mkdirSync('dist', {recursive:true});
writeFileSync('dist/worker.mjs', source);
