/**
 * Inspect catalog fields, including non-enumerable and symbol properties.
 */

import * as UtilObject from '@litert/utils-object';

const sourceTag = Symbol('catalog-source');
const product = {
    'title': 'Green tea',
    'price': 12,
    [sourceTag]: 'demo',
};
Object.defineProperty(product, 'revision', { 'value': 3, 'enumerable': false });

console.log('Fields:', UtilObject.getPropertyNames(product));
