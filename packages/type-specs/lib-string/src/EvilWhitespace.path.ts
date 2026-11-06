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

import * as Lib from '@litert/utils-string/functions/EvilWhitespace';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

type IIncludes = (text: string) => boolean;
type IReplaces = (text: string, replacement?: string) => string;

/**
 * Keep deprecated aliases callable with the same explicit signatures.
 *
 * @covers @litert/utils-string/functions/EvilWhitespace#includeEvilWhitespaceChars
 * @covers @litert/utils-string/functions/EvilWhitespace#replaceEvilWhitespaceChars
 * @covers @litert/utils-string/functions/EvilWhitespace#includeEvilSpaceChars
 * @covers @litert/utils-string/functions/EvilWhitespace#replaceEvilSpaceChars
 */
export function caseWhitespaceAliases(): void {

    const included = Lib.includeEvilWhitespaceChars('message');
    const replaced = Lib.replaceEvilWhitespaceChars('message');
    const custom = Lib.replaceEvilWhitespaceChars('message', '_');
    expectExactType<boolean, typeof included>();
    expectExactType<string, typeof replaced>();
    expectExactType<string, typeof custom>();
    expectExactType<IIncludes, typeof Lib.includeEvilSpaceChars>();
    expectExactType<IReplaces, typeof Lib.replaceEvilSpaceChars>();
    // @ts-expect-error Whitespace detection accepts strings.
    Lib.includeEvilWhitespaceChars(1);
    // @ts-expect-error The replacement must be a string.
    Lib.replaceEvilWhitespaceChars('message', false);
    // @ts-expect-error The deprecated detection alias still requires a string.
    Lib.includeEvilSpaceChars(1);
    // @ts-expect-error The deprecated replacement alias still requires a string.
    Lib.replaceEvilSpaceChars('message', false);
}
