import type * as UtilTypes from '@litert/utils-ts-types';

// Associate each product SKU with its available stock count.
const warehouse: UtilTypes.IDict<number, string> = { 'book': 12, 'pen': 40 };
const reserved: UtilTypes.IDict<number, string> = { 'book': 2 };
console.log('Available books:', warehouse['book'] - reserved['book']);
