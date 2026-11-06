/**
 * Validate a lowercase CSS class name with hyphen-separated segments.
 */

import * as UtilString from '@litert/utils-string';

const proposedName = 'retry-button-v2';

console.log('Result:', UtilString.isLowerKebabCase(proposedName)); // true
// true
// true
console.log('Wrong case:', UtilString.isLowerKebabCase('Retry-Button-V2')); // false
console.log('Wrong separator:', UtilString.isLowerKebabCase('retry_button_v2')); // false
console.log('Empty segment:', UtilString.isLowerKebabCase('retry--button')); // false
