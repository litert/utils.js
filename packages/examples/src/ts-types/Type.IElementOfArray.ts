import type * as UtilTypes from '@litert/utils-ts-types';

interface IOrder {
    id: string;
    amount: number;
}

const orders: IOrder[] = [{ 'id': 'order-1', 'amount': 24 }];
type ISelectedOrder = UtilTypes.IElementOfArray<typeof orders>;

function printReceipt(order: ISelectedOrder): void {

    console.log(`Receipt ${order.id}: ${order.amount}`);
}

const selected: UtilTypes.IElementOfArray<typeof orders> = orders[0];
printReceipt(selected);
