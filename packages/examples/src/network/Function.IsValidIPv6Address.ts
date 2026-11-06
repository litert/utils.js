import * as UtilNetwork from '@litert/utils-network';

// Accept IPv6 literals while rejecting malformed configuration values.
console.log('Documentation address:', UtilNetwork.isValidIPv6Address('2001:db8::1'));
console.log('Invalid address:', UtilNetwork.isValidIPv6Address('2001:::1'));
console.log('Loopback:', UtilNetwork.isValidIPv6Address('::1'));
