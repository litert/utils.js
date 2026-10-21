import * as UtilNetwork from '@litert/utils-network';
import { normalizeIPv6Address } from '@litert/utils-network/functions/NormalizeIPv6Address';
import * as LibUtils from '@litert/utils';

// Expand compressed addresses into a consistent representation for inventory records.
console.log('Expanded:', UtilNetwork.normalizeIPv6Address('2001:db8::1', false));
console.log('Padded groups:', normalizeIPv6Address('2001:db8::1', true));
console.log('Loopback record:', LibUtils.Network.normalizeIPv6Address('::1', true));
