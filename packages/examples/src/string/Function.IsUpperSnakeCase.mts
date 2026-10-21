/**
 * Validate a proposed constant name.
 */

import * as UtilString from '@litert/utils-string';
import { isUpperSnakeCase } from '@litert/utils-string/functions/NameCase';
import * as LibUtils from '@litert/utils';

const proposedName = 'MAX_RETRIES';

console.log('Package:', UtilString.isUpperSnakeCase(proposedName));
console.log('Subpath:', isUpperSnakeCase(proposedName));
console.log('Bundle:', LibUtils.String.isUpperSnakeCase(proposedName));
console.log('Invalid name:', isUpperSnakeCase('maxRetries'));
