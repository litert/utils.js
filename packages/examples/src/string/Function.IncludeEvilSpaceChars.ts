/**
 * Legacy spelling: prefer includeEvilWhitespaceChars in new integrations.
 */

import * as UtilString from '@litert/utils-string';

const productCode = 'SKU\u200B2026';

// eslint-disable-next-line @typescript-eslint/no-deprecated -- Demonstrate the legacy public export.
console.log('Result:', UtilString.includeEvilSpaceChars(productCode));

console.log('Recommended API:', UtilString.includeEvilWhitespaceChars(productCode));
