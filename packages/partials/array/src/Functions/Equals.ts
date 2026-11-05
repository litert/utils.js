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
 * Check whether two arrays have the same elements in the same order.
 *
 * For arrays of basic values, compare may be omitted. Provide compare to
 * decide whether each pair of elements at the same position matches.
 *
 * By default, values are compared without type conversion. NaN equals NaN
 * and 0 equals -0. Objects match only when they are the same object.
 *
 * The function checks its arguments before comparing lengths. If the lengths
 * differ, it returns false without calling compare. It stops at the first
 * pair that does not match. Two empty arrays are equal.
 *
 * @param a   The first array.
 * @param b   The second array.
 * @param compare   An optional comparison function, with the element from a first.
 *
 * @returns true if the lengths match and every pair at the same position matches.
 * @throws {TypeError} If a or b is not an array, or compare is neither a function,
 *                    null nor undefined.
 * @throws Errors from compare are passed to the caller unchanged.
 *
 * @example
 * ```ts
 * equals([1, 2], [1, 2]); // true
 * equals([1, 2], [2, 1]); // false
 * ```
 */
export function equals<T extends tT.IBasicType>(
    a: readonly T[],
    b: readonly T[],
    compare?: tT.IFunction<[x: T, y: T], boolean>,
): boolean;

/**
 * Check whether two arrays have the same elements in the same order.
 *
 * Provide compare to decide whether each pair of elements at the same
 * position matches, or pass null to compare the elements themselves.
 *
 * By default, values are compared without type conversion. NaN equals NaN
 * and 0 equals -0. Objects match only when they are the same object.
 *
 * The function checks its arguments before comparing lengths. If the lengths
 * differ, it returns false without calling compare. It stops at the first
 * pair that does not match. Two empty arrays are equal.
 *
 * @param a   The first array.
 * @param b   The second array.
 * @param compare   A comparison function, or null to compare the elements directly.
 *
 * @returns true if the lengths match and every pair at the same position matches.
 * @throws {TypeError} If a or b is not an array, or compare is neither a function,
 *                    null nor undefined.
 * @throws Errors from compare are passed to the caller unchanged.
 *
 * @example
 * ```ts
 * equals([{ id: 1 }], [{ id: 1 }], (x, y) => x.id === y.id); // true
 * ```
 */
export function equals<T>(
    a: readonly T[],
    b: readonly T[],
    compare: tT.IFunction<[x: T, y: T], boolean> | null,
): boolean;

/**
 * Check whether two arrays have the same elements in the same order.
 *
 * The function checks arguments before comparing lengths and elements. It
 * compares elements at the same position and stops at the first mismatch.
 * Neither input is changed.
 */
export function equals<T>(
    a: readonly T[],
    b: readonly T[],
    compare?: tT.IFunction<[x: T, y: T], boolean> | null,
): boolean {

    if (!Array.isArray(a) || !Array.isArray(b)) {

        throw new TypeError('a and b must be arrays');
    }

    if (
        compare !== undefined &&
        compare !== null &&
        typeof compare !== 'function'
    ) {

        throw new TypeError('compare must be a function, null or undefined');
    }

    if (a.length !== b.length) {

        return false;
    }

    if (a.length === 0) {
        return true;
    }

    if (compare) {

        for (let i = 0; i < a.length; i++) {

            if (!compare(a[i], b[i])) {
                return false;
            }
        }
    }
    else {

        for (let i = 0; i < a.length; i++) {

            const x = a[i];
            const y = b[i];

            if (x !== y && !Object.is(x, y)) {

                return false;
            }
        }
    }

    return true;
}
