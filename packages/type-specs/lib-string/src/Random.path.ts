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

import * as Lib from '@litert/utils-string/functions/Random';
import { expectType } from '@litert/utils-test/functions/ExpectType';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Keep the random function, charset constants and every enum member public.
 *
 * @covers @litert/utils-string/functions/Random#random
 * @covers @litert/utils-string/functions/Random#ERandomStringCharset
 * @covers @litert/utils-string/functions/Random#DEFAULT_RANDOM_CHARSET
 */
export function caseRandomCharacters(): void {

    const defaultCharset = Lib.random(8);
    const selectedCharset = Lib.random(8, Lib.ERandomStringCharset.DEC_DIGIT);
    expectExactType<string, typeof defaultCharset>();
    expectExactType<string, typeof selectedCharset>();
    expectExactType<string, typeof Lib.DEFAULT_RANDOM_CHARSET>();
    expectExactType<'ABCDEFGHIJKLMNOPQRSTUVWXYZ', `${Lib.ERandomStringCharset.UPPER_ALPHA}`>();
    expectExactType<'abcdefghijklmnopqrstuvwxyz', `${Lib.ERandomStringCharset.LOWER_ALPHA}`>();
    expectExactType<'0123456789', `${Lib.ERandomStringCharset.DEC_DIGIT}`>();
    expectExactType<'0123456789ABCDEF', `${Lib.ERandomStringCharset.UPPER_HEX_DIGIT}`>();
    expectExactType<'0123456789abcdef', `${Lib.ERandomStringCharset.LOWER_HEX_DIGIT}`>();
    expectType<Lib.ERandomStringCharset>(Lib.ERandomStringCharset.UPPER_ALPHA);
    // @ts-expect-error Length must be numeric.
    Lib.random('8');
    // @ts-expect-error Charset must be textual.
    Lib.random(8, ['a', 'b']);
    // @ts-expect-error Arbitrary strings are not declared enum members.
    const invalid: Lib.ERandomStringCharset = 'abc';
    void invalid;
}
