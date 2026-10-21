import * as UtilNetwork from '@litert/utils-network';
import { isValidIPv6Address } from '@litert/utils-network/functions/IsValidIPv6Address';
import * as LibUtils from '@litert/utils';

// Accept IPv6 literals while rejecting malformed configuration values.
console.log('Documentation address:', UtilNetwork.isValidIPv6Address('2001:db8::1'));
console.log('Invalid address:', isValidIPv6Address('2001:::1'));
console.log('Loopback:', LibUtils.Network.isValidIPv6Address('::1'));
