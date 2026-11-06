import * as UtilArray from '@litert/utils-array';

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
console.log('Pen:', UtilArray.toDict(products, product => product.sku)['pen']);
console.log('Catalog:', UtilArray.toDict(products, 'sku'));
