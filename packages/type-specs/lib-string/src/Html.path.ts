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

import * as Lib from '@litert/utils-string/functions/Html';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Accept readonly replacement pairs and return escaped text.
 *
 * @covers @litert/utils-string/functions/Html#htmlEscape
 */
export function caseHtmlReplacementPairs(): void {

    const pairs: ReadonlyArray<readonly [string, string]> = [['{', '&#123;']];
    const escaped = Lib.htmlEscape('<message>');
    const extended = Lib.htmlEscape('{message}', pairs);
    expectExactType<string, typeof escaped>();
    expectExactType<string, typeof extended>();
    // @ts-expect-error The input must be textual.
    Lib.htmlEscape(1);
    // @ts-expect-error Replacement pairs contain exactly two string elements.
    Lib.htmlEscape('message', [['x', 1]]);
}
