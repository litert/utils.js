/**
 * Validate a proposed component name.
 */

import * as UtilString from '@litert/utils-string';
import { isPascalCase } from '@litert/utils-string/functions/NameCase';
import * as LibUtils from '@litert/utils';

const proposedName = 'InvoiceReport';

console.log('Package:', UtilString.isPascalCase(proposedName));
console.log('Subpath:', isPascalCase(proposedName));
console.log('Bundle:', LibUtils.String.isPascalCase(proposedName));
console.log('Invalid name:', isPascalCase('invoice_report'));
