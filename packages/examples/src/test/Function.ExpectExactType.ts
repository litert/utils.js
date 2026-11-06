import { expectExactType } from '@litert/utils-test';

interface IInvoiceLine {

    quantity: number;
    unitPrice: number;
}

const lines: IInvoiceLine[] = [
    { 'quantity': 2, 'unitPrice': 25 },
    { 'quantity': 1, 'unitPrice': 75 },
];
const total = lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);

// Type arguments compare the inferred result with the written contract.
// No value is passed, and no runtime validation takes place.
expectExactType<number, typeof total>();
console.log(`Invoice total: ${total}`);
