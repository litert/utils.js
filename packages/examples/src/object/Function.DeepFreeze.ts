/**
 * Publish nested application settings that consumers can read without changing them.
 */

import * as UtilObject from '@litert/utils-object';

const settings = {
    'theme': { 'name': 'light' },
    'features': ['search', 'export'],
};
const frozenSettings = UtilObject.deepFreeze(structuredClone(settings));

console.log('Result:', frozenSettings.theme.name, Object.isFrozen(frozenSettings.theme));
console.log('Result:', frozenSettings.features, Object.isFrozen(frozenSettings.features));
console.log('Result:', frozenSettings, Object.isFrozen(frozenSettings));
