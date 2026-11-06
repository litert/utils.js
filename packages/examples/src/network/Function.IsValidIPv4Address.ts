import * as UtilNetwork from '@litert/utils-network';

// Validate an IPv4 address before saving a device configuration.
console.log('Device address:', UtilNetwork.isValidIPv4Address('192.168.1.10'));
console.log('Invalid octet:', UtilNetwork.isValidIPv4Address('256.0.0.1'));
console.log('Loopback:', UtilNetwork.isValidIPv4Address('127.0.0.1'));
