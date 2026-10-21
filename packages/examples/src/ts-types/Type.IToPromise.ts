import type * as UtilTypes from '@litert/utils-ts-types';
import type * as LibUtils from '@litert/utils';

// Wrapping an existing Promise type does not create Promise<Promise<string>>.
function loadReceipt(): UtilTypes.IToPromise<string> {

    return Promise.resolve('Receipt order-1');
}

const receipt: LibUtils.IToPromise<ReturnType<typeof loadReceipt>> = loadReceipt();

async function main(): Promise<void> {

    console.log('Loaded receipt:', await receipt);
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
