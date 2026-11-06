import * as UtilConcurrent from '@litert/concurrent';

// This deprecated count-based policy is retained for existing integrations.
// Prefer ErrorRateCircuitBreakerCounter for new error-rate policies.

// eslint-disable-next-line @typescript-eslint/no-deprecated -- Teach existing legacy configurations and point to the replacement.
const counter = new UtilConcurrent.LegacyCircuitBreakerCounter(2);

counter.record(false);
counter.record(true);
console.log('A success does not clear the legacy failure count:', counter.isBlocked());

counter.record(false);
console.log('Two failures reach the configured threshold:', counter.isBlocked());
counter.reset();
