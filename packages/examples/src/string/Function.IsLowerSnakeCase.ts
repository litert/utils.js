/**
 * Validate a proposed database column name.
 */

import * as UtilString from '@litert/utils-string';
import { isLowerSnakeCase } from '@litert/utils-string/functions/NameCase';
import * as LibUtils from '@litert/utils';

const proposedName = 'retry_count';

console.log('Package:', UtilString.isLowerSnakeCase(proposedName));
console.log('Subpath:', isLowerSnakeCase(proposedName));
console.log('Bundle:', LibUtils.String.isLowerSnakeCase(proposedName));
console.log('Invalid name:', isLowerSnakeCase('retryCount'));
