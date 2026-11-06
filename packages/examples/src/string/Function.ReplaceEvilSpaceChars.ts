/**
 * Legacy spelling: prefer replaceEvilWhitespaceChars in new integrations.
 */

import * as UtilString from '@litert/utils-string';

const productCode = 'SKU\u200B2026';

// eslint-disable-next-line @typescript-eslint/no-deprecated -- Demonstrate the legacy public export.
console.log('Result:', UtilString.replaceEvilSpaceChars(productCode));

console.log('Recommended API:', UtilString.replaceEvilWhitespaceChars(productCode));
