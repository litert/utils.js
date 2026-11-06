/**
 * Validate a proposed database column name.
 */

import * as UtilString from '@litert/utils-string';

const proposedName = 'retry_count';

console.log('Result:', UtilString.isLowerSnakeCase(proposedName));

console.log('Invalid name:', UtilString.isLowerSnakeCase('retryCount'));
