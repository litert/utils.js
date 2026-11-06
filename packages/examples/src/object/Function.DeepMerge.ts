/**
 * Combine application defaults with deployment overrides and merge array entries by index.
 */

import * as UtilObject from '@litert/utils-object';

const defaults = {
    'http': { 'host': 'localhost', 'port': 8080 },
    'workers': [{ 'name': 'email', 'retries': 2 }],
};
const deployment = {
    'http': { 'port': 9000 },
    'workers': [{ 'retries': 5 }],
};
const options: UtilObject.IDeepMergeOptions = { 'arrayAsValue': false };
const settings = UtilObject.deepMerge(defaults, deployment, options);

console.log('Settings:', settings);
console.log('Merged worker entries:', settings.workers);

console.log('Replace worker list:', UtilObject.deepMerge(defaults, deployment, { 'arrayAsValue': true }));
console.log('Original defaults:', defaults);
