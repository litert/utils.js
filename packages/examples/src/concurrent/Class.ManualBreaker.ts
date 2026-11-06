import * as UtilConcurrent from '@litert/concurrent';

function pauseMaintenance(): void {

    const controller = new UtilConcurrent.ManualBreaker();
    controller.on('error', (error: UtilConcurrent.IManualBreakerEvents['error'][0]) => {

        console.error(error);
        process.exitCode = 1;
    });
    const breaker: UtilConcurrent.IBreaker = controller;
    const readStatus: UtilConcurrent.ISimpleFn = () => 'Service available';
    console.log(breaker.call(readStatus));
    controller.open();

    try {

        breaker.call(readStatus);
    }
    catch (error) {

        if (!(error instanceof UtilConcurrent.E_BREAKER_OPENED)) {

            throw error;
        }

        console.log('Requests paused for maintenance.');
    }

    controller.close();
    console.log(breaker.wrap(readStatus)());
}

pauseMaintenance();
