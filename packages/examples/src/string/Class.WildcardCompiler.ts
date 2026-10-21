/**
 * Select report files with a wildcard pattern and optionally treat question marks literally.
 */

import * as UtilString from '@litert/utils-string';
import { WildcardCompiler } from '@litert/utils-string/class/WildcardCompiler';
import * as LibUtils from '@litert/utils';

const options: UtilString.IWildcardCompilerOptions = {
    'disableQuestionMark': false,
};
const packageCompiler = new UtilString.WildcardCompiler(options);
const subpathCompiler = new WildcardCompiler(options);
const bundleCompiler = new LibUtils.String.WildcardCompiler(options);
const reportPattern = 'reports/invoice-202?.csv';

console.log('Package:', packageCompiler.compile(reportPattern).test('reports/invoice-2026.csv'));
console.log('Subpath:', subpathCompiler.compile(reportPattern).test('reports/invoice-2025.csv'));
console.log('Bundle pattern:', bundleCompiler.compileToString(reportPattern));
console.log('Other file:', packageCompiler.compile(reportPattern).test('reports/notes.txt'));
const literalCompiler = new WildcardCompiler({ 'disableQuestionMark': true });
console.log('Literal question mark:', literalCompiler.compile('draft?.csv').test('draft?.csv'));
