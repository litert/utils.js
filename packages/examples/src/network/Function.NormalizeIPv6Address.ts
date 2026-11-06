import * as UtilNetwork from '@litert/utils-network';

// Expand compressed addresses into a consistent representation for inventory records.
console.log('Expanded:', UtilNetwork.normalizeIPv6Address('2001:db8::1', false));
console.log('Padded groups:', UtilNetwork.normalizeIPv6Address('2001:db8::1', true));
console.log('Loopback record:', UtilNetwork.normalizeIPv6Address('::1', true));
