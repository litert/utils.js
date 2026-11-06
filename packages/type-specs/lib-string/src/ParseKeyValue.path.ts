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

import * as Lib from '@litert/utils-string/functions/ParseKeyValue';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

interface IKeyValueOptions {

    assignSign?: string;
    trimKey?: boolean;
    trimValue?: boolean;
}

/**
 * Keep the nullable named tuple and optional parsing switches.
 *
 * @covers @litert/utils-string/functions/ParseKeyValue#parseKeyValue
 * @covers @litert/utils-string/functions/ParseKeyValue#IParseKeyValueOptions
 */
export function caseKeyValueTuple(): void {

    const options: Lib.IParseKeyValueOptions = { 'assignSign': ':', 'trimKey': true, 'trimValue': false };
    const defaults: Lib.IParseKeyValueOptions = {};
    const result = Lib.parseKeyValue('mode=test');
    const custom = Lib.parseKeyValue('mode:test', options);
    expectExactType<[key: string, value: string] | null, typeof result>();
    expectExactType<[key: string, value: string] | null, typeof custom>();
    expectExactType<IKeyValueOptions, Lib.IParseKeyValueOptions>();
    void defaults;
    // @ts-expect-error Key/value expressions must be strings.
    Lib.parseKeyValue(1);
    // @ts-expect-error The assignment separator must be a string.
    Lib.parseKeyValue('mode=test', { 'assignSign': false });
    // @ts-expect-error Trimming switches must be boolean.
    Lib.parseKeyValue('mode=test', { 'trimKey': 'yes' });
}
