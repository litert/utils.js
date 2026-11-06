import * as UtilAsync from '@litert/utils-async';

async function main(): Promise<void> {

    console.log('Waiting between three refresh attempts.');
    await UtilAsync.sleep(5);
    console.log('First refresh complete.');

    await UtilAsync.sleep(5);
    console.log('Second refresh complete.');

    await UtilAsync.sleep(5);
    console.log('Final refresh complete.');
}

main().catch((error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
