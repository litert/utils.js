/**
 * Validate a proposed JSON property name.
 */

import * as UtilString from '@litert/utils-string';
import { isLowerCamelCase } from '@litert/utils-string/functions/NameCase';
import * as LibUtils from '@litert/utils';

const proposedName = 'retryCount';

console.log('Package:', UtilString.isLowerCamelCase(proposedName));
console.log('Subpath:', isLowerCamelCase(proposedName));
console.log('Bundle:', LibUtils.String.isLowerCamelCase(proposedName));
console.log('Invalid name:', isLowerCamelCase('RetryCount'));
