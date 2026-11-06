/**
 * Validate a proposed component name.
 */

import * as UtilString from '@litert/utils-string';

const proposedName = 'InvoiceReport';

console.log('Result:', UtilString.isPascalCase(proposedName));

console.log('Invalid name:', UtilString.isPascalCase('invoice_report'));
