/**
 * Detect changes in ordered invoice lines using SKU and quantity.
 */
import * as UtilArray from '@litert/utils-array';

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
const unchangedInvoice = UtilArray.equals(saved, edited, compareLines);

console.log('Unchanged invoice:', unchangedInvoice);

const reordered = UtilArray.equals(saved, [...edited].reverse(), compareLines);
const changed = UtilArray.equals(saved, [
    { 'sku': 'book', 'quantity': 3 },
    { 'sku': 'pen', 'quantity': 1 },
], compareLines);
console.log('Reordered invoice:', reordered);
console.log('Changed quantity:', changed);

let comparisons = 0;
const differentLength = UtilArray.equals(saved, [], () => {

    comparisons++;
    return true;
});
console.log('Different lengths:', differentLength, 'Comparisons performed:', comparisons);

// Only basic-value arrays may omit compare in TypeScript.
console.log('Same ordered labels:', UtilArray.equals(['home', 'work'], ['home', 'work']));
