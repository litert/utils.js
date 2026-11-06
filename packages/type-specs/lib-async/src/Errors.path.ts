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

import * as Lib from '@litert/utils-async/errors';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Async error constructors accept contexts and timeout exposes its unresolved Promise.
 *
 * @covers @litert/utils-async/errors#E_TIMEOUT
 * @covers @litert/utils-async/errors#E_ABORTED
 * @covers @litert/utils-async/errors#E_FIBER_EXITED
 * @covers @litert/utils-async/errors#IAsyncErrorContext
 */
export function caseErrors(): void {

    const context: Lib.IAsyncErrorContext = { unresolvedPromise: Promise.resolve(1) };
    const timeout = new Lib.E_TIMEOUT(context, new Error());
    const aborted = new Lib.E_ABORTED(context);
    const exited = new Lib.E_FIBER_EXITED();
    const unresolved = timeout.unresolvedPromise;
    const matches = Lib.E_ABORTED.isAbortedError(aborted);
    expectExactType<Promise<unknown> | undefined, typeof unresolved>();
    expectExactType<boolean, typeof matches>();
    const errors: Error[] = [timeout, aborted, exited];
    void errors;
    // @ts-expect-error A context must be an object.
    new Lib.E_TIMEOUT('bad');
}

/* eslint-disable @typescript-eslint/no-explicit-any -- Verify public error dictionary compatibility. */
interface IAsyncContextContract extends Record<string | number | symbol, any> {

    unresolvedPromise?: Promise<unknown>;
}
interface IErrorResources {

    readonly context: IAsyncContextContract;
    readonly origin: unknown;
}
interface ITimeoutMetadata {

    readonly unresolvedPromise?: Promise<unknown>;
}
type IAbortDetector = (value: unknown) => boolean;

/**
 * Retain readonly context, origin and timeout metadata and unknown-valued abort detection.
 *
 * @covers @litert/utils-async/errors#E_TIMEOUT
 * @covers @litert/utils-async/errors#E_ABORTED
 * @covers @litert/utils-async/errors#E_FIBER_EXITED
 * @covers @litert/utils-async/errors#IAsyncErrorContext
 */
export function caseAsyncErrorResources(): void {

    expectExactType<IAsyncContextContract, Lib.IAsyncErrorContext>();
    expectExactType<IErrorResources, Pick<Lib.E_TIMEOUT, 'context' | 'origin'>>();
    expectExactType<IErrorResources, Pick<Lib.E_ABORTED, 'context' | 'origin'>>();
    expectExactType<IErrorResources, Pick<Lib.E_FIBER_EXITED, 'context' | 'origin'>>();
    expectExactType<ITimeoutMetadata, Pick<Lib.E_TIMEOUT, 'unresolvedPromise'>>();
    expectExactType<IAbortDetector, typeof Lib.E_ABORTED.isAbortedError>();
    const hasInstance = Lib.E_ABORTED[Symbol.hasInstance];
    expectExactType<IAbortDetector, typeof hasInstance>();
    const empty = new Lib.E_TIMEOUT();
    const originated = new Lib.E_FIBER_EXITED({}, Symbol('origin'));
    void empty;
    void originated;
    // @ts-expect-error An unresolved Promise must remain a Promise.
    const invalid: Lib.IAsyncErrorContext = { 'unresolvedPromise': 1 };
    // @ts-expect-error Aborted-error context must be an object.
    new Lib.E_ABORTED('bad');
    // @ts-expect-error Fiber-exit context must be an object.
    new Lib.E_FIBER_EXITED('bad');
    void invalid;
}
