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

import * as Lib from '@litert/utils-string/functions/Lines';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Accept text and optional string or regular-expression separators.
 *
 * @covers @litert/utils-string/functions/Lines#splitIntoLines
 * @covers @litert/utils-string/functions/Lines#toUnixString
 * @covers @litert/utils-string/functions/Lines#toWindowsString
 * @covers @litert/utils-string/functions/Lines#toMacString
 */
export function caseLineConversions(): void {

    const lines = Lib.splitIntoLines('first\nsecond');
    const textual = Lib.splitIntoLines('first|second', '|');
    const regex = Lib.splitIntoLines('first;second', /;/);
    expectExactType<string[], typeof lines>();
    expectExactType<string[], typeof textual>();
    expectExactType<string[], typeof regex>();
    const unix = Lib.toUnixString('first\r\nsecond');
    const windows = Lib.toWindowsString('first\nsecond');
    const mac = Lib.toMacString('first\nsecond');
    expectExactType<string, typeof unix>();
    expectExactType<string, typeof windows>();
    expectExactType<string, typeof mac>();
    // @ts-expect-error Separators must be strings or regular expressions.
    Lib.splitIntoLines('line', 1);
    // @ts-expect-error Converters require string input.
    Lib.toUnixString(1);
    // @ts-expect-error Converters require string input.
    Lib.toWindowsString(1);
    // @ts-expect-error Converters require string input.
    Lib.toMacString(1);
}
