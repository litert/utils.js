/**
 * Validate a contact address against an allowed domain list.
 */

import * as UtilString from '@litert/utils-string';
import { isEmailAddress } from '@litert/utils-string/functions/IsEmailAddress';
import * as LibUtils from '@litert/utils';

const options: UtilString.IEmailValidationOptions = {
    'domains': ['example.com'],
    'maxLength': 80,
};

console.log('Package:', UtilString.isEmailAddress('support@example.com', options));
console.log('Subpath:', isEmailAddress('billing@example.com', options));
console.log('Bundle:', LibUtils.String.isEmailAddress('orders@example.com', options));
console.log('Blocked domain:', isEmailAddress('support@example.org', options));
console.log('Invalid address:', isEmailAddress('missing-at-sign', options));
