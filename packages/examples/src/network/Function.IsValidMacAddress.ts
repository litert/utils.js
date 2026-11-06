import * as UtilNetwork from '@litert/utils-network';

// Both common MAC separators are accepted for a device inventory.
console.log('Colon notation:', UtilNetwork.isValidMacAddress('02:00:00:00:00:01'));
console.log('Hyphen notation:', UtilNetwork.isValidMacAddress('02-00-00-00-00-01'));
console.log('Invalid inventory value:', UtilNetwork.isValidMacAddress('not-a-mac'));
