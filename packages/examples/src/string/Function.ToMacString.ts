/**
 * Convert a legacy text export to classic Mac line endings.
 */

import * as UtilString from '@litert/utils-string';
import { toMacString } from '@litert/utils-string/functions/Lines';
import * as LibUtils from '@litert/utils';

const report = 'tea,12\r\ncoffee,8\nwater,20\rjuice,5';

// JSON makes the resulting line endings visible in terminal output.
console.log('Package:', JSON.stringify(UtilString.toMacString(report)));
console.log('Subpath:', JSON.stringify(toMacString(report)));
console.log('Bundle:', JSON.stringify(LibUtils.String.toMacString(report)));
