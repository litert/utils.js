/**
 * Identify the model class of an existing invoice instance.
 */

import * as UtilObject from '@litert/utils-object';
import { getConstructor } from '@litert/utils-object/functions/GetConstructor';
import * as LibUtils from '@litert/utils';

class Invoice {

    public status = 'draft';
}

const invoice = new Invoice();
const packageConstructor = UtilObject.getConstructor(invoice);
const subpathConstructor = getConstructor(invoice);
const bundleConstructor = LibUtils.Object.getConstructor(invoice);

console.log('Package model:', packageConstructor.name, new packageConstructor().status);
console.log('Subpath model:', subpathConstructor.name, new subpathConstructor().status);
console.log('Bundle model:', bundleConstructor.name, new bundleConstructor().status);
