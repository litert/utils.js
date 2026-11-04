/**
 * Validate a lowercase CSS class name with hyphen-separated segments.
 */

import * as UtilString from '@litert/utils-string';
import { isLowerKebabCase } from '@litert/utils-string/functions/NameCase';
import * as LibUtils from '@litert/utils';

const proposedName = 'retry-button-v2';

console.log('Package:', UtilString.isLowerKebabCase(proposedName)); // true
console.log('Subpath:', isLowerKebabCase(proposedName)); // true
console.log('Bundle:', LibUtils.String.isLowerKebabCase(proposedName)); // true
console.log('Wrong case:', isLowerKebabCase('Retry-Button-V2')); // false
console.log('Wrong separator:', isLowerKebabCase('retry_button_v2')); // false
console.log('Empty segment:', isLowerKebabCase('retry--button')); // false
