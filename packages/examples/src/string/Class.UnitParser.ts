/**
 * Read a configured upload size, normalizing unit names and aliases.
 */

import * as UtilString from '@litert/utils-string';

const megabyteUnit: UtilString.IUnitInfo = {
    'name': 'MB',
    'aliases': ['megabytes'],
};
const options: UtilString.IUnitParserOptions = {
    'format': '{value}{unit}',
    'units': ['B', 'KB', megabyteUnit],
    'maxDecimalPlaces': 2,
};
const parser = new UtilString.UnitParser(options);

const uploadLimit: UtilString.IUnitParserResult | null = parser.parse('1.5megabytes');

console.log('Upload limit:', uploadLimit);
console.log('Upload limit:', parser.parse('512kb'));
console.log('Upload limit:', parser.parse('20MB'));
console.log('Unsupported unit:', parser.parse('2GB'));
