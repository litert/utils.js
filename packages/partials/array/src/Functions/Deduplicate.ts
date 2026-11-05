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

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Compatibility type for the overloaded deduplicate function.
 *
 * @deprecated Use typeof deduplicate instead.
 */
export type IDeduplicateFn = typeof deduplicate;

/**
 * Remove duplicate elements from an array.
 *
 * For arrays of basic values, makeKey may be omitted. Provide makeKey to
 * choose which elements count as duplicates. The result keeps the input order.
 *
 * Values and keys are compared without type conversion. NaN equals NaN and
 * 0 equals -0. Objects match only when they are the same object.
 * Without makeKey, -0 is returned as 0.
 *
 * @param items   The array to process.
 * @param makeKey   An optional function that returns a key for each element.
 *
 * @returns A new array with duplicates removed, in the input order.
 * @throws {TypeError} If items is not an array, or makeKey is neither a function,
 *                    null nor undefined.
 * @throws Errors from makeKey are passed to the caller unchanged.
 *
 * @example
 * ```ts
 * deduplicate([1, 2, 2, 3]); // [1, 2, 3]
 * ```
 */
export function deduplicate<T extends tT.IBasicType>(
    items: readonly T[],
    makeKey?: tT.IFunction<[value: T]>,
): T[];

/**
 * Remove duplicate elements from an array.
 *
 * Provide makeKey to choose which elements count as duplicates, or pass null
 * to compare the elements themselves. The first element for each key is kept
 * in the input order.
 *
 * Values and keys are compared without type conversion. NaN equals NaN and
 * 0 equals -0. Objects match only when they are the same object.
 * Without makeKey, -0 is returned as 0.
 *
 * @param items   The array to process.
 * @param makeKey   A key function, or null to compare the elements directly.
 *
 * @returns A new array with duplicates removed, in the input order.
 * @throws {TypeError} If items is not an array, or makeKey is neither a function,
 *                    null nor undefined.
 * @throws Errors from makeKey are passed to the caller unchanged.
 *
 * @example
 * ```ts
 * deduplicate([{ id: 1 }, { id: 1 }], user => user.id); // [{ id: 1 }]
 * ```
 */
export function deduplicate<T extends tT.IAdvancedType>(
    items: readonly T[],
    makeKey: tT.IFunction<[value: T]> | null,
): T[];

/**
 * Remove duplicate elements from an array.
 *
 * The result keeps the input order. With makeKey, it keeps the first element
 * for each key; otherwise, it compares the values themselves. Arguments are
 * checked before processing an empty input.
 */
export function deduplicate<T extends any[]>(
    items: ReadonlyArray<tT.IElementOfArray<T>>,
    makeKey?: tT.IFunction<[value: tT.IElementOfArray<T>]> | null,
): T {

    if (!Array.isArray(items)) {

        throw new TypeError('items must be an array');
    }

    if (
        makeKey !== undefined &&
        makeKey !== null &&
        typeof makeKey !== 'function'
    ) {

        throw new TypeError('makeKey must be a function, null or undefined');
    }

    if (!items.length) {

        return [] as unknown as T;
    }

    if (makeKey) {

        const m = new Map<any, any>();

        for (const i of items) {

            const k = makeKey(i);

            if (!m.has(k)) {

                m.set(k, i);
            }
        }

        return Array.from(m.values()) as T;
    }

    return Array.from(new Set(items)) as T;
}
