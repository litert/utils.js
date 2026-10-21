/**
 * Legacy spelling: prefer replaceEvilWhitespaceChars in new integrations.
 */

import * as UtilString from '@litert/utils-string';
import { replaceEvilSpaceChars } from '@litert/utils-string/functions/EvilWhitespace';
import * as LibUtils from '@litert/utils';

const productCode = 'SKU\u200B2026';

// eslint-disable-next-line @typescript-eslint/no-deprecated -- Demonstrate the legacy public export.
console.log('Package:', UtilString.replaceEvilSpaceChars(productCode));
// eslint-disable-next-line @typescript-eslint/no-deprecated -- Demonstrate the legacy public export.
console.log('Subpath:', replaceEvilSpaceChars(productCode));
// eslint-disable-next-line @typescript-eslint/no-deprecated -- Demonstrate the legacy public export.
console.log('Bundle:', LibUtils.String.replaceEvilSpaceChars(productCode));
console.log('Recommended API:', UtilString.replaceEvilWhitespaceChars(productCode));
