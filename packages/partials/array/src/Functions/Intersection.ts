/**
 * Copyright 2026 Angus.Fenying <fenying@litert.org>
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import type * as tT from '@litert/utils-ts-types';

/**
 * Return the unique elements common to two arrays of basic values.
 *
 * @param a         The array supplying the result elements and their order.
 * @param b         The array supplying the keys to retain.
 * @param makeKey   An optional key generator applied to both arrays.
 *
 * @returns The first element from a for each common key, in a's order.
 * @throws {TypeError} If makeKey is neither a function, null nor undefined.
 *
 * @example
 * ```ts
 * intersection([3, 2, 2, 1], [2, 3, 3]); // [3, 2]
 * ```
 */
export function intersection<T extends tT.IBasicType>(
    a: readonly T[],
    b: readonly T[],
    makeKey?: tT.IFunction<[value: T]>,
): T[];

/**
 * Return one element from a for each key present in both arrays.
 *
 * Keys use SameValueZero equality: NaN equals NaN, signed zeros are equal,
 * and objects are compared by reference. The key generator must return a
 * stable key for equivalent elements. Callback exceptions propagate.
 *
 * @param a         The array supplying the result elements and their order.
 * @param b         The array supplying the keys to retain.
 * @param makeKey   A key generator for both arrays, or null to compare the
 *                  elements themselves, including object references.
 *
 * @returns The first element from a for each common key, in a's order.
 * @throws {TypeError} If makeKey is neither a function, null nor undefined.
 *
 * @example
 * ```ts
 * intersection([{ id: 1 }, { id: 1 }], [{ id: 1 }], user => user.id);
 * // [{ id: 1 }], using the first object from a.
 * ```
 */
export function intersection<T>(
    a: readonly T[],
    b: readonly T[],
    makeKey: tT.IFunction<[value: T]> | null,
): T[];

/**
 * Compute a unique intersection without modifying either input array.
 */
export function intersection<T>(
    a: readonly T[],
    b: readonly T[],
    makeKey?: tT.IFunction<[value: T]> | null,
): T[] {

    if (
        makeKey !== undefined &&
        makeKey !== null &&
        typeof makeKey !== 'function'
    ) {

        throw new TypeError('makeKey must be a function, null or undefined');
    }

    if (!a.length || !b.length) {
        return [];
    }

    const mapA = new Map<unknown, T>();

    for (const value of a) {

        const key = makeKey ? makeKey(value) : value;

        // Only take the first occurrence
        if (!mapA.has(key)) {

            mapA.set(key, value);
        }
    }

    const keysB = new Set(makeKey ? b.map(makeKey) : b);

    for (const key of mapA.keys()) {

        if (!keysB.has(key)) {

            mapA.delete(key);
        }
    }

    return Array.from(mapA.values());
}
