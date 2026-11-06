/**
 * Validate a proposed constant name.
 */

import * as UtilString from '@litert/utils-string';

const proposedName = 'MAX_RETRIES';

console.log('Result:', UtilString.isUpperSnakeCase(proposedName));

console.log('Invalid name:', UtilString.isUpperSnakeCase('maxRetries'));
