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

import * as Lib from '@litert/utils-string/functions/RegexpEscape';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

type IEscape = (text: string) => string;

/**
 * Preserve the complete string-to-string callable alias.
 *
 * @covers @litert/utils-string/functions/RegexpEscape#regexpEscape
 */
export function caseEscapingCallable(): void {

    const escaped = Lib.regexpEscape('invoice.id');
    expectExactType<string, typeof escaped>();
    expectExactType<IEscape, typeof Lib.regexpEscape>();
    // @ts-expect-error Regular expression escaping accepts strings.
    Lib.regexpEscape(/invoice/);
    // @ts-expect-error A source string is required.
    Lib.regexpEscape();
}
