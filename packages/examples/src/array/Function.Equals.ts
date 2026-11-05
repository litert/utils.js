/**
 * Detect changes in ordered invoice lines using SKU and quantity.
 */
import * as NodeAssert from 'node:assert/strict';
import * as UtilArray from '@litert/utils-array';
import { equals } from '@litert/utils-array/functions/Equals';
import * as LibUtils from '@litert/utils';

interface IInvoiceLine {
    sku: string;
    quantity: number;
}

function compareLines(x: IInvoiceLine, y: IInvoiceLine): boolean {

    return x.sku === y.sku && x.quantity === y.quantity;
}

const saved: readonly IInvoiceLine[] = [
    { 'sku': 'book', 'quantity': 2 },
    { 'sku': 'pen', 'quantity': 1 },
];
const edited: readonly IInvoiceLine[] = [
    { 'sku': 'book', 'quantity': 2 },
    { 'sku': 'pen', 'quantity': 1 },
];
const fromRoot = UtilArray.equals(saved, edited, compareLines);
const fromSubpath = equals(saved, edited, compareLines);
const fromBundle = LibUtils.Array.equals(saved, edited, compareLines);
NodeAssert.strictEqual(fromRoot, true);
NodeAssert.strictEqual(fromSubpath, true);
NodeAssert.strictEqual(fromBundle, true);
console.log('Unchanged invoice from package root:', fromRoot);
console.log('Unchanged invoice from subpath:', fromSubpath);
console.log('Unchanged invoice from bundle:', fromBundle);

const reordered = equals(saved, [...edited].reverse(), compareLines);
const changed = equals(saved, [
    { 'sku': 'book', 'quantity': 3 },
    { 'sku': 'pen', 'quantity': 1 },
], compareLines);
NodeAssert.strictEqual(reordered, false);
NodeAssert.strictEqual(changed, false);
console.log('Reordered invoice:', reordered);
console.log('Changed quantity:', changed);

let comparisons = 0;
const differentLength = equals(saved, [], () => {

    comparisons++;
    return true;
});
NodeAssert.strictEqual(differentLength, false);
NodeAssert.strictEqual(comparisons, 0);
console.log('Different lengths:', differentLength, 'Comparisons performed:', comparisons);

// Only basic-value arrays may omit compare in TypeScript.
console.log('Same ordered labels:', equals(['home', 'work'], ['home', 'work']));
