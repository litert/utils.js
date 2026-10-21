import * as UtilArray from '@litert/utils-array';
import { toDict } from '@litert/utils-array/functions/ToDict';
import * as LibUtils from '@litert/utils';

interface IProduct {
    sku: string;
    price: number;
}

const products: IProduct[] = [
    { 'sku': 'book', 'price': 12 },
    { 'sku': 'pen', 'price': 2 },
];

// Index products by a property or a callback for quick lookups.
console.log('Book:', UtilArray.toDict(products, 'sku')['book']);
console.log('Pen:', toDict(products, product => product.sku)['pen']);
console.log('Bundle catalog:', LibUtils.Array.toDict(products, 'sku'));
