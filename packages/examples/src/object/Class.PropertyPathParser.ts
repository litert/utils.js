/**
 * Parse a configured catalog field path before reading nested values.
 */

import * as UtilObject from '@litert/utils-object';
import { PropertyPathParser } from '@litert/utils-object/class/PropertyPathParser';
import * as LibUtils from '@litert/utils';

const packageParser = new UtilObject.PropertyPathParser();
const subpathParser = new PropertyPathParser();
const bundleParser = new LibUtils.Object.PropertyPathParser();

console.log('Package path:', packageParser.parse('$.products[0].price'));
console.log('Subpath path:', subpathParser.parse('$.products[1].title'));
console.log('Bundle path:', bundleParser.parse('$.metadata["display.name"]'));
console.log('Root path:', packageParser.parse('$'));
const catalog = { 'products': [{ 'price': 12 }] };
const path = packageParser.parse('$.products[0].price');
console.log('Resolved price:', UtilObject.getPropertyByPath(catalog, path));
