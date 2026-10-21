import type * as UtilTypes from '@litert/utils-ts-types';
import type * as LibUtils from '@litert/utils';

// Hooks can compute a price immediately or retrieve it asynchronously.
type IPriceHook = () => UtilTypes.IMaybeAsync<number>;
const localPrice: IPriceHook = () => 12;
const remotePrice: IPriceHook = () => Promise.resolve(15);

async function printPrice(value: LibUtils.IMaybeAsync<number>): Promise<void> {

    console.log('Price:', await value);
}

async function main(): Promise<void> {

    await printPrice(localPrice());
    await printPrice(remotePrice());
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
