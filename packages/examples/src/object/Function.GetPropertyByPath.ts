/**
 * Read a nested catalog price and provide a fallback for missing entries.
 */

import * as UtilObject from '@litert/utils-object';
import { getPropertyByPath } from '@litert/utils-object/functions/GetPropertyByPath';
import * as LibUtils from '@litert/utils';

const catalog = {
    'products': [
        { 'title': 'Green tea', 'price': 12 },
        { 'title': 'Coffee', 'price': 18 },
    ],
};
const options: UtilObject.IGetPropertyByPathOptions = { 'defaultValue': 'Unavailable' };

console.log('Package price:', UtilObject.getPropertyByPath(catalog, '$.products[0].price', options));
console.log('Subpath price:', getPropertyByPath(catalog, '$.products[1].price', options));
console.log('Bundle price:', LibUtils.Object.getPropertyByPath(catalog, '$.products[0].price', options));
console.log('Missing product:', getPropertyByPath(catalog, '$.products[2].price', options));
const path = new UtilObject.PropertyPathParser().parse('$.products[1].title');
console.log('Preparsed path:', getPropertyByPath(catalog, path));
