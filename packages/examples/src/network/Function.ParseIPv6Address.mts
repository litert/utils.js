import * as UtilNetwork from '@litert/utils-network';
import { parseIPv6Address } from '@litert/utils-network/functions/ParseIPv6Address';
import * as LibUtils from '@litert/utils';

// Split addresses into eight hexadecimal groups for a network inspector.
console.log('Hex groups:', UtilNetwork.parseIPv6Address('2001:db8::1', false));
console.log('Padded groups:', parseIPv6Address('2001:db8::1', true));
console.log('Loopback groups:', LibUtils.Network.parseIPv6Address('::1', false));
