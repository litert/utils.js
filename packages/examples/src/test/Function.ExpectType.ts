import { expectType } from '@litert/utils-test';

interface IInvoiceSummary {

    total: number;
    currency: string;
}

const summary = { 'total': 125, 'currency': 'USD', 'invoiceCount': 3 };

// The result may include more information than a caller needs.
// This checks assignability during compilation and performs no runtime validation.
expectType<IInvoiceSummary>(summary);
console.log(`Invoice total: ${summary.total} ${summary.currency}`);
