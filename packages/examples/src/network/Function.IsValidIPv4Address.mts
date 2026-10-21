import * as UtilNetwork from '@litert/utils-network';
import { isValidIPv4Address } from '@litert/utils-network/functions/IsValidIPv4Address';
import * as LibUtils from '@litert/utils';

// Validate an IPv4 address before saving a device configuration.
console.log('Device address:', UtilNetwork.isValidIPv4Address('192.168.1.10'));
console.log('Invalid octet:', isValidIPv4Address('256.0.0.1'));
console.log('Loopback:', LibUtils.Network.isValidIPv4Address('127.0.0.1'));
