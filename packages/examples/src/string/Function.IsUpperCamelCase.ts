/**
 * Validate a proposed class name.
 */

import * as UtilString from '@litert/utils-string';

const proposedName = 'RetryPolicy';

console.log('Result:', UtilString.isUpperCamelCase(proposedName));

console.log('Invalid name:', UtilString.isUpperCamelCase('retry_policy'));
