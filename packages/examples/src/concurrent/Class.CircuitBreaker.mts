import * as UtilConcurrent from '@litert/concurrent';
import { CircuitBreaker } from '@litert/concurrent/class/CircuitBreaker';
import * as LibUtils from '@litert/utils';

function isolateFailingService(breakerCtor: typeof CircuitBreaker): void {

    const options: UtilConcurrent.ICircuitBreakerOptions = {
        'requestCounter': new UtilConcurrent.ErrorRateCircuitBreakerCounter({
            'errorRateThreshold': 0.5,
            'minRequest': 1,
        }),
        'cooldownTimeMs': 1000,
        'warmupThreshold': 1,
    };
    const breaker = new breakerCtor(options);
    breaker.on('error', (error: UtilConcurrent.ICircuitBreakerEvents['error'][0]) => {

        console.error(error);
        process.exitCode = 1;
    });
    breaker.on('opened', () => {

        console.log('Service isolated.');
    });
    breaker.on('closed', () => {

        console.log('Service restored.');
    });
    const outage = new Error('Upstream service unavailable.');

    try {

        breaker.call(() => {

            throw outage;
        });
    }
    catch (error) {

        if (error !== outage) {

            throw error;
        }

        console.log('Original request failed:', outage.message);
    }

    breaker.close();
    console.log(breaker.call(() => 'Healthy response'));
}

isolateFailingService(UtilConcurrent.CircuitBreaker);
isolateFailingService(CircuitBreaker);
isolateFailingService(LibUtils.Concurrent.CircuitBreaker);

// Existing configurations can retain the deprecated count-based options.
// eslint-disable-next-line @typescript-eslint/no-deprecated -- Demonstrate the legacy public export.
const legacyOptions: UtilConcurrent.ICircuitBreakerOptionsLegacy = { 'breakThreshold': 2 };
const legacy = new CircuitBreaker(legacyOptions);
legacy.on('error', (error: unknown) => {

    console.error(error);
    process.exitCode = 1;
});
console.log(legacy.call(() => 'Legacy configuration still works'));
