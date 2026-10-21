/**
 * Read configuration assignments without losing separators inside the value.
 */

import * as UtilString from '@litert/utils-string';
import { parseKeyValue } from '@litert/utils-string/functions/ParseKeyValue';
import * as LibUtils from '@litert/utils';

const options: UtilString.IParseKeyValueOptions = {
    'assignSign': '=>',
    'trimKey': true,
    'trimValue': true,
};

console.log('Package:', UtilString.parseKeyValue(' host => localhost ', options));
console.log('Subpath:', parseKeyValue(' query => page=2 ', options));
console.log('Bundle:', LibUtils.String.parseKeyValue(' port => 8080 ', options));
console.log('Missing separator:', parseKeyValue('not-an-assignment'));
