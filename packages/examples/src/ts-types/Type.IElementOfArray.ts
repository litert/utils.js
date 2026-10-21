import type * as UtilTypes from '@litert/utils-ts-types';
import type * as LibUtils from '@litert/utils';

interface IOrder {
    id: string;
    amount: number;
}

const orders: IOrder[] = [{ 'id': 'order-1', 'amount': 24 }];
type ISelectedOrder = UtilTypes.IElementOfArray<typeof orders>;

function printReceipt(order: ISelectedOrder): void {

    console.log(`Receipt ${order.id}: ${order.amount}`);
}

const selected: LibUtils.IElementOfArray<typeof orders> = orders[0];
printReceipt(selected);
