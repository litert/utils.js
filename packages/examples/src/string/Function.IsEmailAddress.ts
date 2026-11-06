/**
 * Validate a contact address against an allowed domain list.
 */

import * as UtilString from '@litert/utils-string';

const options: UtilString.IEmailValidationOptions = {
    'domains': ['example.com'],
    'maxLength': 80,
};

console.log('Result:', UtilString.isEmailAddress('support@example.com', options));
console.log('Result:', UtilString.isEmailAddress('billing@example.com', options));
console.log('Result:', UtilString.isEmailAddress('orders@example.com', options));
console.log('Blocked domain:', UtilString.isEmailAddress('support@example.org', options));
console.log('Invalid address:', UtilString.isEmailAddress('missing-at-sign', options));
