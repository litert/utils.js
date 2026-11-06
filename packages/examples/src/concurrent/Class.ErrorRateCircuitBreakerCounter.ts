import * as UtilConcurrent from '@litert/concurrent';

const options: UtilConcurrent.IErrorRateCircuitBreakerCounterOptions = {
    'errorRateThreshold': 0.5,
    'minRequest': 2,
    'createCounter': (): UtilConcurrent.ICounter => new UtilConcurrent.SlideWindowCounter(),
};

const counter = new UtilConcurrent.ErrorRateCircuitBreakerCounter(options);

counter.record(true);
console.log('One success is below the minimum sample size:', counter.isBlocked());
counter.record(false);
console.log('A 50% failure rate opens the breaker:', counter.isBlocked());
counter.reset();
