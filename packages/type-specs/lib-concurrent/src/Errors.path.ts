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

import * as Lib from '@litert/concurrent/errors';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';
import { expectType } from '@litert/utils-test/functions/ExpectType';

/**
 * Public concurrency errors accept optional dictionaries and arbitrary origins and expose standard Error fields.
 * Invalid context primitives and writes to inherited readonly fields must be rejected.
 * @covers @litert/concurrent/errors#E_RATE_LIMITED
 * @covers @litert/concurrent/errors#E_BREAKER_OPENED
 */
export function caseErrors(): void {

    const limited = new Lib.E_RATE_LIMITED({ 'client': 'reader' }, new Error('cause'));
    const opened = new Lib.E_BREAKER_OPENED({ 'service': 'catalog' }, null);
    const defaultLimited = new Lib.E_RATE_LIMITED();
    const defaultOpened = new Lib.E_BREAKER_OPENED();
    expectType<Error>(limited);
    expectType<Error>(opened);
    expectType<Error>(defaultLimited);
    expectType<Error>(defaultOpened);
    expectExactType<unknown, typeof limited.origin>();
    expectExactType<unknown, typeof opened.origin>();
    expectExactType<string, typeof limited.name>();
    expectExactType<string, typeof opened.message>();
    // @ts-expect-error Contexts must be dictionaries.
    new Lib.E_RATE_LIMITED('client');
    // @ts-expect-error Breaker contexts also require dictionaries.
    new Lib.E_BREAKER_OPENED(1);
    // @ts-expect-error Context references are readonly.
    limited.context = {};
    // @ts-expect-error Origin references are readonly.
    opened.origin = null;
}
