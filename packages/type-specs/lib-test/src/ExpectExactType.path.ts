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

/* eslint-disable @typescript-eslint/no-explicit-any -- Verify public any defaults and any/unknown/never distinctions. */
import * as Lib from '@litert/utils-test/functions/ExpectExactType';

interface IMutable {

    id: number;
}
interface IReadonly {

    readonly id: number;
}
interface IOptional {

    id?: number;
}
type IGenericIdentity = <T>(value: T) => T;
type IRenamedIdentity = <TOther>(value: TOther) => TOther;
interface IOverloaded {

    (value: string): string;
    (value: number): number;
}
type IStringCall = (value: string) => string;

/**
 * Accept identical types while distinguishing special types and widening.
 *
 * @covers @litert/utils-test/functions/ExpectExactType#expectExactType
 */
export function caseExactSpecialTypes(): void {

    Lib.expectExactType<any, any>();
    Lib.expectExactType<unknown, unknown>();
    Lib.expectExactType<never, never>();
    Lib.expectExactType<void, void>();
    Lib.expectExactType<undefined, undefined>();
    const result = Lib.expectExactType<number, number>();
    const noValue: void = result;
    void noValue;
    // @ts-expect-error Any and unknown are different types.
    Lib.expectExactType<any, unknown>();
    // @ts-expect-error Any and never are different types.
    Lib.expectExactType<any, never>();
    // @ts-expect-error Any does not match an ordinary concrete type.
    Lib.expectExactType<any, number>();
    // @ts-expect-error Never and unknown are different types.
    Lib.expectExactType<never, unknown>();
    // @ts-expect-error Void and undefined are different types.
    Lib.expectExactType<void, undefined>();
    // @ts-expect-error A literal is narrower than its primitive type.
    Lib.expectExactType<'ready', string>();
    // @ts-expect-error Only matching types permit an empty argument list.
    Lib.expectExactType<number, string>();
    // @ts-expect-error Matching types accept no value arguments.
    Lib.expectExactType<number, number>(1);
}
/**
 * Distinguish modifiers, tuple shapes and callable contracts.
 *
 * @covers @litert/utils-test/functions/ExpectExactType#expectExactType
 */
export function caseExactStructures(): void {

    Lib.expectExactType<IMutable, IMutable>();
    Lib.expectExactType<IGenericIdentity, IRenamedIdentity>();
    Lib.expectExactType<IOverloaded, IOverloaded>();
    // @ts-expect-error Readonly properties belong to a different contract.
    Lib.expectExactType<IMutable, IReadonly>();
    // @ts-expect-error Optional and required properties differ.
    Lib.expectExactType<IMutable, IOptional>();
    // @ts-expect-error Fixed tuples and arrays differ.
    Lib.expectExactType<[number], number[]>();
    // @ts-expect-error Nullable and non-nullable types differ.
    Lib.expectExactType<string, string | null>();
    // @ts-expect-error A single overload does not represent the complete callable contract.
    Lib.expectExactType<IOverloaded, IStringCall>();
}
/**
 * Preserve reflexivity inside unresolved generic scopes.
 *
 * @covers @litert/utils-test/functions/ExpectExactType#expectExactType
 */
export function caseExactGeneric<T>(value: T): void {

    Lib.expectExactType<T, typeof value>();
}
