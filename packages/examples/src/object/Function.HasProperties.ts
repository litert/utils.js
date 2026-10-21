/**
 * Check that a deployment configuration includes its required fields.
 */

import * as UtilObject from '@litert/utils-object';
import { hasProperties } from '@litert/utils-object/functions/HasProperties';
import * as LibUtils from '@litert/utils';

const configuration: Record<string, unknown> = {
    'host': 'localhost',
    'port': 8080,
};

console.log('Package:', UtilObject.hasProperties(configuration, ['host', 'port']));
console.log('Subpath:', hasProperties(configuration, ['host', 'port']));
console.log('Bundle:', LibUtils.Object.hasProperties(configuration, ['host', 'port']));
console.log('Missing credentials:', hasProperties(configuration, ['username', 'password']));
