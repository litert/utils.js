/**
 * Combine application defaults with deployment overrides and merge array entries by index.
 */

import * as UtilObject from '@litert/utils-object';
import { deepMerge } from '@litert/utils-object/functions/DeepMerge';
import * as LibUtils from '@litert/utils';

const defaults = {
    'http': { 'host': 'localhost', 'port': 8080 },
    'workers': [{ 'name': 'email', 'retries': 2 }],
};
const deployment = {
    'http': { 'port': 9000 },
    'workers': [{ 'retries': 5 }],
};
const options: UtilObject.IDeepMergeOptions = { 'arrayAsValue': false };
const settings: UtilObject.IMergeObject<typeof defaults, typeof deployment> =
    UtilObject.deepMerge(defaults, deployment, options);
const workers: UtilObject.IMergeArray<typeof defaults.workers, typeof deployment.workers> = settings.workers;

console.log('Package settings:', settings);
console.log('Merged worker entries:', workers);
console.log('Subpath settings:', deepMerge(defaults, deployment, options));
console.log('Bundle settings:', LibUtils.Object.deepMerge(defaults, deployment, options));
console.log('Replace worker list:', deepMerge(defaults, deployment, { 'arrayAsValue': true }));
console.log('Original defaults:', defaults);
