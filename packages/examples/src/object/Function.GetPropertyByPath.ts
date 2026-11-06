/**
 * Read a nested catalog price and provide a fallback for missing entries.
 */

import * as UtilObject from '@litert/utils-object';

const catalog = {
    'products': [
        { 'title': 'Green tea', 'price': 12 },
        { 'title': 'Coffee', 'price': 18 },
    ],
};
const options: UtilObject.IGetPropertyByPathOptions = { 'defaultValue': 'Unavailable' };

console.log('Price:', UtilObject.getPropertyByPath(catalog, '$.products[0].price', options));
console.log('Price:', UtilObject.getPropertyByPath(catalog, '$.products[1].price', options));

console.log('Missing product:', UtilObject.getPropertyByPath(catalog, '$.products[2].price', options));
const path = new UtilObject.PropertyPathParser().parse('$.products[1].title');
console.log('Preparsed path:', UtilObject.getPropertyByPath(catalog, path));
