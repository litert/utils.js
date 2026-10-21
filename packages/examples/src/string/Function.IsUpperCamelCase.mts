/**
 * Validate a proposed class name.
 */

import * as UtilString from '@litert/utils-string';
import { isUpperCamelCase } from '@litert/utils-string/functions/NameCase';
import * as LibUtils from '@litert/utils';

const proposedName = 'RetryPolicy';

console.log('Package:', UtilString.isUpperCamelCase(proposedName));
console.log('Subpath:', isUpperCamelCase(proposedName));
console.log('Bundle:', LibUtils.String.isUpperCamelCase(proposedName));
console.log('Invalid name:', isUpperCamelCase('retry_policy'));
