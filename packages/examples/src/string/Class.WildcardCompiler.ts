/**
 * Select report files with a wildcard pattern and optionally treat question marks literally.
 */

import * as UtilString from '@litert/utils-string';

const options: UtilString.IWildcardCompilerOptions = {
    'disableQuestionMark': false,
};
const compiler = new UtilString.WildcardCompiler(options);
const reportPattern = 'reports/invoice-202?.csv';

console.log('Result:', compiler.compile(reportPattern).test('reports/invoice-2026.csv'));
console.log('Result:', compiler.compile(reportPattern).test('reports/invoice-2025.csv'));
console.log('Pattern:', compiler.compileToString(reportPattern));
console.log('Other file:', compiler.compile(reportPattern).test('reports/notes.txt'));
const literalCompiler = new UtilString.WildcardCompiler({ 'disableQuestionMark': true });
console.log('Literal question mark:', literalCompiler.compile('draft?.csv').test('draft?.csv'));
