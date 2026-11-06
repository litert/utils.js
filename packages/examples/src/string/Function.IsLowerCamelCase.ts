/**
 * Validate a proposed JSON property name.
 */

import * as UtilString from '@litert/utils-string';

const proposedName = 'retryCount';

console.log('Result:', UtilString.isLowerCamelCase(proposedName));

console.log('Invalid name:', UtilString.isLowerCamelCase('RetryCount'));
