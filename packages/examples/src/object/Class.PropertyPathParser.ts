/**
 * Parse a configured catalog field path before reading nested values.
 */

import * as UtilObject from '@litert/utils-object';

const parser = new UtilObject.PropertyPathParser();

console.log('Path:', parser.parse('$.products[0].price'));
console.log('Path:', parser.parse('$.products[1].title'));
console.log('Path:', parser.parse('$.metadata["display.name"]'));
console.log('Root path:', parser.parse('$'));
const catalog = { 'products': [{ 'price': 12 }] };
const path = parser.parse('$.products[0].price');
console.log('Resolved price:', UtilObject.getPropertyByPath(catalog, path));
