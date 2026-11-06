/**
 * Recognize class-based handlers before constructing a registered component.
 */

import * as UtilObject from '@litert/utils-object';

class InvoiceHandler {

    public kind = 'invoice';
}

const handlerFactory = (): InvoiceHandler => new InvoiceHandler();

console.log('Result:', UtilObject.isClassConstructor(InvoiceHandler));

console.log('Factory function:', UtilObject.isClassConstructor(handlerFactory));
