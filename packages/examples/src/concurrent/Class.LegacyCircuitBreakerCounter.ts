import * as UtilConcurrent from '@litert/concurrent';
import { LegacyCircuitBreakerCounter } from '@litert/concurrent/class/CircuitBreaker';
import * as LibUtils from '@litert/utils';

// This deprecated count-based policy is retained for existing integrations.
// Prefer ErrorRateCircuitBreakerCounter for new error-rate policies.
const counters: UtilConcurrent.ICircuitBreakerCounter[] = [
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- Demonstrate the legacy public export.
    new UtilConcurrent.LegacyCircuitBreakerCounter(2),
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- Demonstrate the legacy public export.
    new LegacyCircuitBreakerCounter(2),
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- Demonstrate the legacy public export.
    new LibUtils.Concurrent.LegacyCircuitBreakerCounter(2),
];

for (const counter of counters) {

    counter.record(false);
    counter.record(true);
    console.log('A success does not clear the legacy failure count:', counter.isBlocked());
    counter.record(false);
    console.log('Two failures reach the configured threshold:', counter.isBlocked());
    counter.reset();
}
