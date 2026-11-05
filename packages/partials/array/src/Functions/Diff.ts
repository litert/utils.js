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
 * Return the elements in the first array but not the second, without duplicates.
 *
 * For arrays of basic values, makeKey may be omitted. Provide makeKey to
 * compare the keys it returns. Keep the first element from a for each key
 * that is absent from b, in the order of a.
 *
 * Values and keys are compared without type conversion. NaN equals NaN and
 * 0 equals -0. Objects match only when they are the same object.
 *
 * @param a   The first array.
 * @param b   The second array.
 * @param makeKey   An optional function that returns a key for each element.
 *
 * @returns A new array of remaining elements, in the order of a.
 * @throws {TypeError} If a or b is not an array, or makeKey is neither a function,
 *                    null nor undefined.
 * @throws Errors from makeKey are passed to the caller unchanged.
 *
 * @example
 * ```ts
 * diff([3, 2, 2, 1], [2, 4]); // [3, 1]
 * ```
 */
export function diff<T extends tT.IBasicType>(
    a: readonly T[],
    b: readonly T[],
    makeKey?: tT.IFunction<[value: T]>,
): T[];

/**
 * Return the elements in the first array but not the second, without duplicates.
 *
 * Provide makeKey to compare the keys it returns, or pass null to compare
 * the elements themselves. Keep the first element from a for each key that
 * is absent from b, in the order of a.
 *
 * Values and keys are compared without type conversion. NaN equals NaN and
 * 0 equals -0. Objects match only when they are the same object.
 *
 * @param a   The first array.
 * @param b   The second array.
 * @param makeKey   A key function, or null to compare the elements directly.
 *
 * @returns A new array of remaining elements, in the order of a.
 * @throws {TypeError} If a or b is not an array, or makeKey is neither a function,
 *                    null nor undefined.
 * @throws Errors from makeKey are passed to the caller unchanged.
 *
 * @example
 * ```ts
 * diff([{ id: 1 }, { id: 2 }], [{ id: 2 }], user => user.id); // [{ id: 1 }]
 * ```
 */
export function diff<T>(
    a: readonly T[],
    b: readonly T[],
    makeKey: tT.IFunction<[value: T]> | null,
): T[];

/**
 * Return the elements in the first array but not the second, without duplicates.
 *
 * The result contains elements from a that have no match in b, with duplicates
 * removed. The order of a is preserved, and neither input is changed.
 */
export function diff<T>(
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

    if (!a.length) {

        return [];
    }

    const elements = new Map<unknown, T>();

    for (const value of a) {

        const key = makeKey ? makeKey(value) : value;

        if (!elements.has(key)) {

            elements.set(key, value);
        }
    }

    for (const value of b) {

        elements.delete(makeKey ? makeKey(value) : value);
    }

    return Array.from(elements.values());
}
