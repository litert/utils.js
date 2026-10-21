/**
 * Apply selected form fields while preserving server-managed account fields.
 */

import * as UtilObject from '@litert/utils-object';
import { copyProperties } from '@litert/utils-object/functions/CopyProperties';
import * as LibUtils from '@litert/utils';

const account = {
    'displayName': 'Sample account',
    'timezone': 'UTC',
    'role': 'reader',
};
const form = {
    'displayName': 'Demo account',
    'timezone': 'Asia/Shanghai',
    'role': 'administrator',
};
const packageAccount = { ...account };
const subpathAccount = { ...account };
const bundleAccount = { ...account };

UtilObject.copyProperties(packageAccount, form, ['displayName', 'timezone']);
copyProperties(subpathAccount, form, ['displayName', 'timezone']);
LibUtils.Object.copyProperties(bundleAccount, form, ['displayName', 'timezone']);
console.log('Package:', packageAccount);
console.log('Subpath:', subpathAccount);
console.log('Bundle:', bundleAccount);
