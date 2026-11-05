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
 * Combine two arrays and remove duplicate elements.
 *
 * For arrays of basic values, makeKey may be omitted. Provide makeKey to
 * choose which elements count as duplicates. Elements from a come before
 * those from b, and the first element for each key is kept.
 *
 * Values and keys are compared without type conversion. NaN equals NaN and
 * 0 equals -0. Objects match only when they are the same object.
 *
 * @param a   The first array.
 * @param b   The second array.
 * @param makeKey   An optional function that returns a key for each element.
 *
 * @returns A new array with duplicates removed, in the order of a followed by b.
 * @throws {TypeError} If a or b is not an array, or makeKey is neither a function,
 *                    null nor undefined.
 * @throws Errors from makeKey are passed to the caller unchanged.
 *
 * @example
 * ```ts
 * union([3, 2, 2], [2, 1]); // [3, 2, 1]
 * ```
 */
export function union<T extends tT.IBasicType>(
    a: readonly T[],
    b: readonly T[],
    makeKey?: tT.IFunction<[value: T]>,
): T[];

/**
 * Combine two arrays and remove duplicate elements.
 *
 * Provide makeKey to choose which elements count as duplicates, or pass null
 * to compare the elements themselves. Elements from a come before those
 * from b, and the first element for each key is kept.
 *
 * Values and keys are compared without type conversion. NaN equals NaN and
 * 0 equals -0. Objects match only when they are the same object.
 *
 * @param a   The first array.
 * @param b   The second array.
 * @param makeKey   A key function, or null to compare the elements directly.
 *
 * @returns A new array with duplicates removed, in the order of a followed by b.
 * @throws {TypeError} If a or b is not an array, or makeKey is neither a function,
 *                    null nor undefined.
 * @throws Errors from makeKey are passed to the caller unchanged.
 *
 * @example
 * ```ts
 * union([{ id: 1 }], [{ id: 1 }, { id: 2 }], user => user.id);
 * // [{ id: 1 }, { id: 2 }]
 * ```
 */
export function union<T>(
    a: readonly T[],
    b: readonly T[],
    makeKey: tT.IFunction<[value: T]> | null,
): T[];

/**
 * Combine two arrays and remove duplicate elements.
 *
 * Elements from a are placed before new elements from b. The first element
 * for each value or key is kept. Neither input is changed.
 */
export function union<T>(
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

    const elements = new Map<unknown, T>();

    for (const items of [a, b]) {

        for (const value of items) {

            const key = makeKey ? makeKey(value) : value;

            if (!elements.has(key)) {

                elements.set(key, value);
            }
        }
    }

    return Array.from(elements.values());
}
