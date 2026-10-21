/**
 * Inspect catalog fields, including non-enumerable and symbol properties.
 */

import * as UtilObject from '@litert/utils-object';
import { getPropertyNames } from '@litert/utils-object/functions/GetPropertyNames';
import * as LibUtils from '@litert/utils';

const sourceTag = Symbol('catalog-source');
const product = {
    'title': 'Green tea',
    'price': 12,
    [sourceTag]: 'demo',
};
Object.defineProperty(product, 'revision', { 'value': 3, 'enumerable': false });

console.log('Package fields:', UtilObject.getPropertyNames(product));
console.log('Subpath fields:', getPropertyNames(product));
console.log('Bundle fields:', LibUtils.Object.getPropertyNames(product));
