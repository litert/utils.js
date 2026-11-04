/**
 * Validate an uppercase application identifier with hyphen-separated segments.
 */

import * as UtilString from '@litert/utils-string';
import { isUpperKebabCase } from '@litert/utils-string/functions/NameCase';
import * as LibUtils from '@litert/utils';

const proposedName = 'RETRY-POLICY-V2';

console.log('Package:', UtilString.isUpperKebabCase(proposedName)); // true
console.log('Subpath:', isUpperKebabCase(proposedName)); // true
console.log('Bundle:', LibUtils.String.isUpperKebabCase(proposedName)); // true
console.log('Wrong case:', isUpperKebabCase('retry-policy-v2')); // false
console.log('Wrong separator:', isUpperKebabCase('RETRY_POLICY_V2')); // false
console.log('Empty segment:', isUpperKebabCase('RETRY--POLICY')); // false
