import * as UtilNetwork from '@litert/utils-network';
import { isValidMacAddress } from '@litert/utils-network/functions/IsValidMacAddress';
import * as LibUtils from '@litert/utils';

// Both common MAC separators are accepted for a device inventory.
console.log('Colon notation:', UtilNetwork.isValidMacAddress('02:00:00:00:00:01'));
console.log('Hyphen notation:', isValidMacAddress('02-00-00-00-00-01'));
console.log('Invalid inventory value:', LibUtils.Network.isValidMacAddress('not-a-mac'));
