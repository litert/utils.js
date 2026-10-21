/**
 * Read a configured upload size, normalizing unit names and aliases.
 */

import * as UtilString from '@litert/utils-string';
import { UnitParser } from '@litert/utils-string/class/UnitParser';
import * as LibUtils from '@litert/utils';

const megabyteUnit: UtilString.IUnitInfo = {
    'name': 'MB',
    'aliases': ['megabytes'],
};
const options: UtilString.IUnitParserOptions = {
    'format': '{value}{unit}',
    'units': ['B', 'KB', megabyteUnit],
    'maxDecimalPlaces': 2,
};
const packageParser = new UtilString.UnitParser(options);
const subpathParser = new UnitParser(options);
const bundleParser = new LibUtils.String.UnitParser(options);
const uploadLimit: UtilString.IUnitParserResult | null = packageParser.parse('1.5megabytes');

console.log('Package upload limit:', uploadLimit);
console.log('Subpath upload limit:', subpathParser.parse('512kb'));
console.log('Bundle upload limit:', bundleParser.parse('20MB'));
console.log('Unsupported unit:', packageParser.parse('2GB'));
