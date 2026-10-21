import * as UtilConcurrent from '@litert/concurrent';
import { ErrorRateCircuitBreakerCounter } from '@litert/concurrent/class/CircuitBreaker';
import * as LibUtils from '@litert/utils';

const options: UtilConcurrent.IErrorRateCircuitBreakerCounterOptions = {
    'errorRateThreshold': 0.5,
    'minRequest': 2,
    'createCounter': (): UtilConcurrent.ICounter => new UtilConcurrent.SlideWindowCounter(),
};
const counters: UtilConcurrent.ICircuitBreakerCounter[] = [
    new UtilConcurrent.ErrorRateCircuitBreakerCounter(options),
    new ErrorRateCircuitBreakerCounter(options),
    new LibUtils.Concurrent.ErrorRateCircuitBreakerCounter(options),
];

for (const counter of counters) {

    counter.record(true);
    console.log('One success is below the minimum sample size:', counter.isBlocked());
    counter.record(false);
    console.log('A 50% failure rate opens the breaker:', counter.isBlocked());
    counter.reset();
}
