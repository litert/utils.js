import * as UtilNetwork from '@litert/utils-network';

// Split addresses into eight hexadecimal groups for a network inspector.
console.log('Hex groups:', UtilNetwork.parseIPv6Address('2001:db8::1', false));
console.log('Padded groups:', UtilNetwork.parseIPv6Address('2001:db8::1', true));
console.log('Loopback groups:', UtilNetwork.parseIPv6Address('::1', false));
