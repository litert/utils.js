/**
 * Parse feature flags, extending the default words and choosing an unknown-value fallback.
 */

import * as UtilString from '@litert/utils-string';
import { parseBooleanValue } from '@litert/utils-string/functions/ParseBooleanValue';
import * as LibUtils from '@litert/utils';

const options: UtilString.IParseBooleanValueOptions = {
    'mappings': {
        ...UtilString.DEFAULT_BOOLEAN_VALUE_MAPPINGS,
        'launch': true,
        'pause': false,
    },
    'defaultValue': false,
};

console.log('Package:', UtilString.parseBooleanValue('ENABLED', options));
console.log('Subpath:', parseBooleanValue('launch', options));
console.log('Bundle:', LibUtils.String.parseBooleanValue('pause', options));
console.log('Unknown fallback:', parseBooleanValue('pending', options));
console.log('Unknown without fallback:', parseBooleanValue('pending'));
console.log('Case-sensitive:', parseBooleanValue('YES', { 'caseSensitive': true }));
