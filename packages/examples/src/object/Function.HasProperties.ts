/**
 * Check that a deployment configuration includes its required fields.
 */

import * as UtilObject from '@litert/utils-object';

const configuration: Record<string, unknown> = {
    'host': 'localhost',
    'port': 8080,
};

console.log('Result:', UtilObject.hasProperties(configuration, ['host', 'port']));

console.log('Missing credentials:', UtilObject.hasProperties(configuration, ['username', 'password']));
