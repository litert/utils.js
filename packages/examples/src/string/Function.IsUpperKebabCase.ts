/**
 * Validate an uppercase application identifier with hyphen-separated segments.
 */

import * as UtilString from '@litert/utils-string';

const proposedName = 'RETRY-POLICY-V2';

console.log('Result:', UtilString.isUpperKebabCase(proposedName)); // true
// true
// true
console.log('Wrong case:', UtilString.isUpperKebabCase('retry-policy-v2')); // false
console.log('Wrong separator:', UtilString.isUpperKebabCase('RETRY_POLICY_V2')); // false
console.log('Empty segment:', UtilString.isUpperKebabCase('RETRY--POLICY')); // false
