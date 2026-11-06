/**
 * Identify the model class of an existing invoice instance.
 */

import * as UtilObject from '@litert/utils-object';

class Invoice {

    public status = 'draft';
}

const invoice = new Invoice();
const invoiceConstructor = UtilObject.getConstructor(invoice);

console.log('Model:', invoiceConstructor.name, new invoiceConstructor().status);
