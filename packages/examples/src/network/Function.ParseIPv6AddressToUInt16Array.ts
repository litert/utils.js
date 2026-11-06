import * as UtilNetwork from '@litert/utils-network';

// Obtain numeric 16-bit groups for binary protocol encoding.
console.log('Numeric groups:', UtilNetwork.parseIPv6AddressToUInt16Array('2001:db8::1'));
const words = UtilNetwork.parseIPv6AddressToUInt16Array('::ffff');
console.log('Final group:', words[7]);
console.log('Loopback words:', UtilNetwork.parseIPv6AddressToUInt16Array('::1'));
