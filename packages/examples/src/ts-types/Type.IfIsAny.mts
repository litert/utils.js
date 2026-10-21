import type * as UtilTypes from '@litert/utils-ts-types';
import type * as LibUtils from '@litert/utils';

// Turn the untyped return of JSON.parse into unknown at a dependency boundary.
// Known types retain their shape; callers must narrow untyped data before reading it.
type ISafeValue<T> = UtilTypes.IfIsAny<T, unknown, T>;
const parsed: ISafeValue<ReturnType<typeof JSON.parse>> = JSON.parse('"Order accepted"');

function printMessage(value: LibUtils.IfIsAny<ReturnType<typeof JSON.parse>, unknown, string>): void {

    if (typeof value === 'string') {

        console.log('Message:', value.toUpperCase());
    }
}

printMessage(parsed);
