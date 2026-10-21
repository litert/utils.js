import type * as UtilTypes from '@litert/utils-ts-types';
import type * as LibUtils from '@litert/utils';

// Type an asynchronous catalog loader and a notification callback.
const loadTitle: UtilTypes.IAsyncFunction<[string], string> = sku => Promise.resolve(`Product: ${sku}`);
const notify: LibUtils.IAsyncFunction<[string], void> = message => {

    console.log('Notification:', message);
    return Promise.resolve();
};

async function main(): Promise<void> {

    await notify(await loadTitle('book'));
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
