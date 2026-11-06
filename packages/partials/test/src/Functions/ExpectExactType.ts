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

/**
 * @internal Compares types in both directions without distributing over unions.
 */
type IExactEqual<TA, TB> =
    (<T>() => T extends TA ? 1 : 2) extends (<T>() => T extends TB ? 1 : 2)
        ? (<T>() => T extends TB ? 1 : 2) extends (<T>() => T extends TA ? 1 : 2)
            ? true
            : false
        : false;

/**
 * Checks that the explicitly supplied expected and actual types match exactly.
 *
 * Supply both type arguments and no value arguments. Different types require an
 * uninhabitable argument, producing a compilation error. The comparison preserves
 * distinctions such as any, never, unknown, literals, readonly and optional
 * properties. Equivalent intersection forms or reordered overloads may differ.
 * Check overload calls separately to verify their inference and accepted inputs.
 *
 * This function performs no runtime validation and returns undefined.
 *
 * @param mismatch An uninhabitable argument required only when the types differ.
 * @returns Nothing.
 *
 * @example
 * ```ts
 * const result = Promise.resolve(42);
 * expectExactType<Promise<number>, typeof result>();
 * ```
 */
export function expectExactType<TExpected, TActual>(
    ...mismatch: IExactEqual<TExpected, TActual> extends true ? [] : [never]
): void {

    void mismatch;
}
