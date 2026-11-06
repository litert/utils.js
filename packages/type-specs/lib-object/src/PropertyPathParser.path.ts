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

import * as Lib from '@litert/utils-object/class/PropertyPathParser';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Construct a parser without options and obtain typed path segments.
 *
 * @covers @litert/utils-object/class/PropertyPathParser#PropertyPathParser
 */
export function caseParserMethod(): void {

    const parser = new Lib.PropertyPathParser();
    const segments = parser.parse('$.invoices[0].id');
    expectExactType<Array<string | number>, typeof segments>();
    // @ts-expect-error The parser receives a textual path.
    parser.parse(['invoices', 0]);
    // @ts-expect-error The constructor accepts no options.
    new Lib.PropertyPathParser({});
}
