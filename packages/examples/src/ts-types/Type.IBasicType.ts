import type * as UtilTypes from '@litert/utils-ts-types';
import type * as LibUtils from '@litert/utils';

// A log field may contain any primitive, including null or an absent value.
function formatLogField(value: UtilTypes.IBasicType): string {

    return String(value);
}

const requestFields: LibUtils.IBasicType[] = ['GET', 200, true, null, undefined, 42n];
console.log('Request fields:', requestFields.map(formatLogField));
