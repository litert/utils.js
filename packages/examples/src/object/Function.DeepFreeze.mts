/**
 * Publish nested application settings that consumers can read without changing them.
 */

import * as UtilObject from '@litert/utils-object';
import { deepFreeze } from '@litert/utils-object/functions/DeepFreeze';
import * as LibUtils from '@litert/utils';

const settings = {
    'theme': { 'name': 'light' },
    'features': ['search', 'export'],
};
const packageSettings = UtilObject.deepFreeze(structuredClone(settings));
const subpathSettings = deepFreeze(structuredClone(settings));
const bundleSettings = LibUtils.Object.deepFreeze(structuredClone(settings));

console.log('Package:', packageSettings.theme.name, Object.isFrozen(packageSettings.theme));
console.log('Subpath:', subpathSettings.features, Object.isFrozen(subpathSettings.features));
console.log('Bundle:', bundleSettings, Object.isFrozen(bundleSettings));
