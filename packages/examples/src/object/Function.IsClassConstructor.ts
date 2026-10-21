/**
 * Recognize class-based handlers before constructing a registered component.
 */

import * as UtilObject from '@litert/utils-object';
import { isClassConstructor } from '@litert/utils-object/functions/IsClassConstructor';
import * as LibUtils from '@litert/utils';

class InvoiceHandler {

    public kind = 'invoice';
}

const handlerFactory = (): InvoiceHandler => new InvoiceHandler();

console.log('Package:', UtilObject.isClassConstructor(InvoiceHandler));
console.log('Subpath:', isClassConstructor(InvoiceHandler));
console.log('Bundle:', LibUtils.Object.isClassConstructor(InvoiceHandler));
console.log('Factory function:', isClassConstructor(handlerFactory));
