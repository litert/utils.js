/**
 * Normalize a shell configuration file to Unix line endings.
 */

import * as UtilString from '@litert/utils-string';

const report = 'tea,12\r\ncoffee,8\nwater,20\rjuice,5';

// JSON makes the resulting line endings visible in terminal output.
console.log('Result:', JSON.stringify(UtilString.toUnixString(report)));
