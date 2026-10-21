/**
 * Build a public product summary from an internal catalog record.
 */

import * as UtilObject from '@litert/utils-object';
import { pickProperties } from '@litert/utils-object/functions/PickProperties';
import * as LibUtils from '@litert/utils';

const product = {
    'id': 'TEA-01',
    'title': 'Green tea',
    'price': 12,
    'supplierCode': 'SUPPLIER-7',
};

console.log('Package:', UtilObject.pickProperties(product, ['id', 'title', 'price']));
console.log('Subpath:', pickProperties(product, ['id', 'title', 'price']));
console.log('Bundle:', LibUtils.Object.pickProperties(product, ['id', 'title', 'price']));
