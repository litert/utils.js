import type * as UtilTypes from '@litert/utils-ts-types';

// Describe interchangeable pricing callbacks with an explicit argument tuple.
const calculateTotal: UtilTypes.IFunction<[number, number], number> = (price, quantity) => price * quantity;
const applyDiscount: UtilTypes.IFunction<[number], number> = total => total * 0.9;
console.log('Discounted order total:', applyDiscount(calculateTotal(12, 3)));
