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
 * Return the elements shared by two arrays, without duplicates.
 *
 * For arrays of basic values, makeKey may be omitted. Provide makeKey to
 * compare the keys it returns. The result uses the first matching element
 * from a for each key and keeps the order of a.
 *
 * Values and keys are compared without type conversion. NaN equals NaN and
 * 0 equals -0. Objects match only when they are the same object.
 *
 * @param a   The first array.
 * @param b   The second array.
 * @param makeKey   An optional function that returns a key for each element.
 *
 * @returns A new array of shared elements, in the order of a.
 * @throws {TypeError} If a or b is not an array, or makeKey is neither a function,
 *                    null nor undefined.
 * @throws Errors from makeKey are passed to the caller unchanged.
 *
 * @example
 * ```ts
 * intersection([3, 2, 2, 1], [2, 3]); // [3, 2]
 * ```
 */
export function intersection<T extends tT.IBasicType>(
    a: readonly T[],
    b: readonly T[],
    makeKey?: tT.IFunction<[value: T]>,
): T[];

/**
 * Return the elements shared by two arrays, without duplicates.
 *
 * Provide makeKey to compare the keys it returns, or pass null to compare
 * the elements themselves. The result uses the first matching element from
 * a for each key and keeps the order of a.
 *
 * Values and keys are compared without type conversion. NaN equals NaN and
 * 0 equals -0. Objects match only when they are the same object.
 *
 * @param a   The first array.
 * @param b   The second array.
 * @param makeKey   A key function, or null to compare the elements directly.
 *
 * @returns A new array of shared elements, in the order of a.
 * @throws {TypeError} If a or b is not an array, or makeKey is neither a function,
 *                    null nor undefined.
 * @throws Errors from makeKey are passed to the caller unchanged.
 *
 * @example
 * ```ts
 * intersection([{ id: 1 }], [{ id: 1 }], user => user.id); // [{ id: 1 }]
 * ```
 */
export function intersection<T>(
    a: readonly T[],
    b: readonly T[],
    makeKey: tT.IFunction<[value: T]> | null,
): T[];

/**
 * Return the elements shared by two arrays, without duplicates.
 *
 * The result keeps the first matching element from a for each value or key,
 * in the same order as a. Neither input is changed.
 */
export function intersection<T>(
    a: readonly T[],
    b: readonly T[],
    makeKey?: tT.IFunction<[value: T]> | null,
): T[] {

    if (!Array.isArray(a) || !Array.isArray(b)) {

        throw new TypeError('a and b must be arrays');
    }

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
