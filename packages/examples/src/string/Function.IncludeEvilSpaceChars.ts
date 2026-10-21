/**
 * Legacy spelling: prefer includeEvilWhitespaceChars in new integrations.
 */

import * as UtilString from '@litert/utils-string';
import { includeEvilSpaceChars } from '@litert/utils-string/functions/EvilWhitespace';
import * as LibUtils from '@litert/utils';

const productCode = 'SKU\u200B2026';

// eslint-disable-next-line @typescript-eslint/no-deprecated -- Demonstrate the legacy public export.
console.log('Package:', UtilString.includeEvilSpaceChars(productCode));
// eslint-disable-next-line @typescript-eslint/no-deprecated -- Demonstrate the legacy public export.
console.log('Subpath:', includeEvilSpaceChars(productCode));
// eslint-disable-next-line @typescript-eslint/no-deprecated -- Demonstrate the legacy public export.
console.log('Bundle:', LibUtils.String.includeEvilSpaceChars(productCode));
console.log('Recommended API:', UtilString.includeEvilWhitespaceChars(productCode));
