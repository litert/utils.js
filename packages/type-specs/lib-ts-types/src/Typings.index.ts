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
import type * as Lib from '@litert/utils-ts-types';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

type INonNullish = NonNullable<unknown>;
type IDefaultFunction = (...args: any) => unknown;
type IDefaultAsyncFunction = (...args: any) => Promise<unknown>;
type IDefaultConstructor = new (...args: any[]) => unknown;
type IUnknownUnary = (id: number) => unknown;
type IAsyncUnknownUnary = (id: number) => Promise<unknown>;
type ITextFunction = (id: number) => string;
type IAsyncTextFunction = (id: number) => Promise<string>;
interface IConstructed {

    id: number;
}
interface INested {

    nested: { id: number; };
    values: number[];
}
interface IOptionalNested {

    nested?: { id?: number; };
    values?: Array<number | undefined>;
}
interface IReadonlyNested {

    readonly nested: { readonly id: number; };
    readonly values: readonly number[];
}

/**
 * Retain dictionary defaults, key constraints and the non-nullish object constraint.
 *
 * @covers @litert/utils-ts-types#IObject
 * @covers @litert/utils-ts-types#IDict
 */
export function caseDictionaryAndObject(): void {

    const object: Lib.IObject = { 'id': 1 };
    expectExactType<INonNullish, Lib.IObject>();
    expectExactType<Record<string | number | symbol, any>, Lib.IDict>();
    expectExactType<Record<string | number | symbol, number>, Lib.IDict<number>>();
    expectExactType<Record<'left' | 'right', number>, Lib.IDict<number, 'left' | 'right'>>();
    void object;
    // @ts-expect-error Null does not satisfy IObject.
    const invalidObject: Lib.IObject = null;
    // @ts-expect-error Dictionary keys cannot be boolean.
    const invalidKeys: Lib.IDict<number, boolean> = {};
    void invalidObject;
    void invalidKeys;
}
/**
 * Preserve callable tuples, return types and constructor instance inference.
 *
 * @covers @litert/utils-ts-types#IFunction
 * @covers @litert/utils-ts-types#IAsyncFunction
 * @covers @litert/utils-ts-types#IConstructor
 * @covers @litert/utils-ts-types#IInstanceOf
 */
export function caseFunctionAndConstructor(): void {

    expectExactType<ITextFunction, Lib.IFunction<[id: number], string>>();
    expectExactType<IAsyncTextFunction, Lib.IAsyncFunction<[id: number], string>>();
    expectExactType<IDefaultFunction, Lib.IFunction>();
    expectExactType<IDefaultAsyncFunction, Lib.IAsyncFunction>();
    expectExactType<IDefaultConstructor, Lib.IConstructor>();
    expectExactType<IUnknownUnary, Lib.IFunction<[id: number]>>();
    expectExactType<IAsyncUnknownUnary, Lib.IAsyncFunction<[id: number]>>();
    expectExactType<unknown, ReturnType<Lib.IFunction>>();
    expectExactType<Promise<unknown>, ReturnType<Lib.IAsyncFunction>>();
    expectExactType<unknown, InstanceType<Lib.IConstructor>>();
    expectExactType<IConstructed, Lib.IInstanceOf<Lib.IConstructor<IConstructed>>>();
    expectExactType<never, Lib.IInstanceOf<string>>();
    const callback: Lib.IFunction<[id: number], string> = id => String(id);
    const asyncCallback: Lib.IAsyncFunction<[id: number], string> = async id => String(id);
    void callback;
    void asyncCallback;
    // @ts-expect-error Function arguments must be represented as an array or tuple.
    expectExactType<never, Lib.IFunction<string, number>>();
    // @ts-expect-error Async function arguments must be represented as an array or tuple.
    expectExactType<never, Lib.IAsyncFunction<number, string>>();
}
/**
 * Apply recursive optional and readonly modifiers through nested object structures.
 *
 * @covers @litert/utils-ts-types#IDeepPartial
 * @covers @litert/utils-ts-types#IDeepReadonly
 */
export function caseRecursiveModifiers(): void {

    expectExactType<IOptionalNested, Lib.IDeepPartial<INested>>();
    expectExactType<IReadonlyNested, Lib.IDeepReadonly<INested>>();
    const partial: Lib.IDeepPartial<INested> = { 'nested': {} };
    void partial;
    // @ts-expect-error Deep partial requires a non-nullish source type.
    expectExactType<never, Lib.IDeepPartial<null>>();
    // @ts-expect-error Deep readonly requires a non-nullish source type.
    expectExactType<never, Lib.IDeepReadonly<undefined>>();
}
/**
 * Preserve primitive unions, array extraction and special-type branches.
 *
 * @covers @litert/utils-ts-types#IBasicType
 * @covers @litert/utils-ts-types#IAdvancedType
 * @covers @litert/utils-ts-types#IElementOfArray
 * @covers @litert/utils-ts-types#IMaybeAsync
 * @covers @litert/utils-ts-types#IMaybeArray
 * @covers @litert/utils-ts-types#IMaybeVoid
 * @covers @litert/utils-ts-types#INullable
 * @covers @litert/utils-ts-types#IToPromise
 * @covers @litert/utils-ts-types#IfIsAny
 * @covers @litert/utils-ts-types#IfIsNever
 */
export function caseUnionAndConditionalHelpers(): void {

    expectExactType<string | number | boolean | symbol | null | undefined | bigint, Lib.IBasicType>();
    expectExactType<INonNullish | any[] | IDefaultFunction | IDefaultConstructor, Lib.IAdvancedType>();
    expectExactType<number | string, Lib.IElementOfArray<[number, string]>>();
    expectExactType<never, Lib.IElementOfArray<[]>>();
    expectExactType<number | Promise<number>, Lib.IMaybeAsync<number>>();
    expectExactType<number | number[], Lib.IMaybeArray<number>>();
    expectExactType<number | void, Lib.IMaybeVoid<number>>();
    expectExactType<number | null, Lib.INullable<number>>();
    expectExactType<Promise<number>, Lib.IToPromise<number>>();
    expectExactType<Promise<number>, Lib.IToPromise<Promise<number>>>();
    expectExactType<Promise<string> | Promise<number>, Lib.IToPromise<string | Promise<number>>>();
    expectExactType<'yes', Lib.IfIsAny<any, 'yes', 'no'>>();
    expectExactType<'no', Lib.IfIsAny<unknown, 'yes', 'no'>>();
    expectExactType<'no', Lib.IfIsAny<never, 'yes', 'no'>>();
    expectExactType<'yes', Lib.IfIsNever<never, 'yes', 'no'>>();
    expectExactType<'no', Lib.IfIsNever<any, 'yes', 'no'>>();
    expectExactType<'no', Lib.IfIsNever<unknown, 'yes', 'no'>>();
    // @ts-expect-error Array extraction accepts only mutable array types.
    expectExactType<never, Lib.IElementOfArray<readonly number[]>>();
}
