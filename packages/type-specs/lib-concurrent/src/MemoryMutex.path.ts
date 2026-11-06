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

import * as Lib from '@litert/concurrent/class/MemoryMutex';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';
import { expectType } from '@litert/utils-test/functions/ExpectType';

interface IExpectedOptions {
    reentrant?: boolean;
}

type IExpectedCallback = (id: number, label?: string) => string;

/**
 * Mutexes retain optional reentrancy, boolean lock operations, shared instances and generic callback signatures.
 * The lock error is an Error with a zero-argument constructor; invalid options and readonly writes are rejected.
 * @covers @litert/concurrent/class/MemoryMutex#MemoryMutex
 * @covers @litert/concurrent/class/MemoryMutex#IMemoryMutexOptions
 * @covers @litert/concurrent/class/MemoryMutex#E_LOCK_FAILED
 */
export function caseMemoryMutex(): void {

    expectExactType<IExpectedOptions, Lib.IMemoryMutexOptions>();
    const mutex = new Lib.MemoryMutex({ 'reentrant': true });
    const defaultMutex = new Lib.MemoryMutex();
    const locked = mutex.lock();
    const unlocked = mutex.unlock();
    const state = mutex.isLocked();
    const shared = mutex.share();
    const result = mutex.run((): string => 'cached');
    const callback: IExpectedCallback = (id, label) => `${id}:${label ?? ''}`;
    const wrapped = mutex.wrap(callback);
    expectExactType<boolean, typeof mutex.reentrant>();
    expectExactType<boolean, typeof locked>();
    expectExactType<boolean, typeof unlocked>();
    expectExactType<boolean, typeof state>();
    expectExactType<Lib.MemoryMutex, typeof shared>();
    expectExactType<string, typeof result>();
    expectExactType<IExpectedCallback, typeof wrapped>();
    expectExactType<[], ConstructorParameters<typeof Lib.E_LOCK_FAILED>>();
    expectType<Error>(new Lib.E_LOCK_FAILED());
    expectType<Lib.MemoryMutex>(defaultMutex);
    // @ts-expect-error Reentrancy is readonly.
    mutex.reentrant = false;
    // @ts-expect-error Reentrancy accepts booleans only.
    new Lib.MemoryMutex({ 'reentrant': 'yes' });
    // @ts-expect-error The mutex executes functions only.
    mutex.run(1);
    // @ts-expect-error Wrapped callbacks retain their required numeric argument.
    wrapped('order');
}
