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

import * as Lib from '@litert/utils-string/class/UnitParser';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

interface IUnitInfoShape {

    name: string;
    aliases?: readonly string[];
}
interface IParserOptions {

    format: string;
    units: ReadonlyArray<string | IUnitInfoShape>;
    caseInsensitive?: boolean;
    maxDecimalPlaces?: number;
}
interface IParserResult {

    value: string;
    unit: string;
}

/**
 * Preserve parser options, readonly configuration and nullable textual results.
 *
 * @covers @litert/utils-string/class/UnitParser#UnitParser
 * @covers @litert/utils-string/class/UnitParser#IUnitInfo
 * @covers @litert/utils-string/class/UnitParser#IUnitParserOptions
 * @covers @litert/utils-string/class/UnitParser#IUnitParserResult
 */
export function caseUnitParserMembers(): void {

    const unit: Lib.IUnitInfo = { 'name': 'MiB', 'aliases': ['MB'] as const };
    const options: Lib.IUnitParserOptions = {
        'format': '{value} {unit}',
        'units': ['B', unit] as const,
        'caseInsensitive': true,
        'maxDecimalPlaces': 2,
    };
    const minimal: Lib.IUnitParserOptions = { 'format': '{value}{unit}', 'units': ['B'] };
    const parser = new Lib.UnitParser(options);
    const parsed = parser.parse('2 MiB');
    expectExactType<IUnitInfoShape, Lib.IUnitInfo>();
    expectExactType<IParserOptions, Lib.IUnitParserOptions>();
    expectExactType<IParserResult, Lib.IUnitParserResult>();
    expectExactType<IParserResult | null, typeof parsed>();
    expectExactType<string, typeof parser.format>();
    expectExactType<boolean, typeof parser.caseInsensitive>();
    expectExactType<number, typeof parser.maxDecimalPlaces>();
    expectExactType<ReadonlyArray<Readonly<IUnitInfoShape>>, typeof parser.units>();
    void minimal;
    // @ts-expect-error The format property is readonly.
    parser.format = '{unit} {value}';
    // @ts-expect-error Case sensitivity is readonly after construction.
    parser.caseInsensitive = false;
    // @ts-expect-error Decimal precision is readonly after construction.
    parser.maxDecimalPlaces = 4;
    // @ts-expect-error The prepared unit property is readonly.
    parser.units = [];
    // @ts-expect-error The prepared unit array is readonly.
    parser.units.push({ 'name': 'GiB' });
    // @ts-expect-error Unit names in prepared configuration are readonly.
    parser.units[0].name = 'new';
    // @ts-expect-error Input to parse must be textual.
    parser.parse(2);
    // @ts-expect-error Parser constructors require options.
    new Lib.UnitParser();
    // @ts-expect-error Both the format and units are required.
    new Lib.UnitParser({ 'format': '{value}{unit}' });
}
