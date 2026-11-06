/**
 * Read configuration assignments without losing separators inside the value.
 */

import * as UtilString from '@litert/utils-string';

const options: UtilString.IParseKeyValueOptions = {
    'assignSign': '=>',
    'trimKey': true,
    'trimValue': true,
};

console.log('Result:', UtilString.parseKeyValue(' host => localhost ', options));
console.log('Result:', UtilString.parseKeyValue(' query => page=2 ', options));
console.log('Result:', UtilString.parseKeyValue(' port => 8080 ', options));
console.log('Missing separator:', UtilString.parseKeyValue('not-an-assignment'));
