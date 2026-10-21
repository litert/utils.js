/**
 * Normalize a shell configuration file to Unix line endings.
 */

import * as UtilString from '@litert/utils-string';
import { toUnixString } from '@litert/utils-string/functions/Lines';
import * as LibUtils from '@litert/utils';

const report = 'tea,12\r\ncoffee,8\nwater,20\rjuice,5';

// JSON makes the resulting line endings visible in terminal output.
console.log('Package:', JSON.stringify(UtilString.toUnixString(report)));
console.log('Subpath:', JSON.stringify(toUnixString(report)));
console.log('Bundle:', JSON.stringify(LibUtils.String.toUnixString(report)));
