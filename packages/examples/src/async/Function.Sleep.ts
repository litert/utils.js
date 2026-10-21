import * as UtilAsync from '@litert/utils-async';
import { sleep } from '@litert/utils-async/functions/Sleep';
import * as LibUtils from '@litert/utils';

async function main(): Promise<void> {

    console.log('Waiting between three refresh attempts.');
    await UtilAsync.sleep(5);
    console.log('First refresh complete.');
    await sleep(5);
    console.log('Second refresh complete.');
    await LibUtils.Async.sleep(5);
    console.log('Final refresh complete.');
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
