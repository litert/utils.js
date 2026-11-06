/**
 * Apply selected form fields while preserving server-managed account fields.
 */

import * as UtilObject from '@litert/utils-object';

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
const updatedAccount = { ...account };

UtilObject.copyProperties(updatedAccount, form, ['displayName', 'timezone']);

console.log('Result:', updatedAccount);
