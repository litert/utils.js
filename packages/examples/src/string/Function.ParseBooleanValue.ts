/**
 * Parse feature flags, extending the default words and choosing an unknown-value fallback.
 */

import * as UtilString from '@litert/utils-string';

const options: UtilString.IParseBooleanValueOptions = {
    'mappings': {
        ...UtilString.DEFAULT_BOOLEAN_VALUE_MAPPINGS,
        'launch': true,
        'pause': false,
    },
    'defaultValue': false,
};

console.log('Result:', UtilString.parseBooleanValue('ENABLED', options));
console.log('Result:', UtilString.parseBooleanValue('launch', options));
console.log('Result:', UtilString.parseBooleanValue('pause', options));
console.log('Unknown fallback:', UtilString.parseBooleanValue('pending', options));
console.log('Unknown without fallback:', UtilString.parseBooleanValue('pending'));
console.log('Case-sensitive:', UtilString.parseBooleanValue('YES', { 'caseSensitive': true }));
