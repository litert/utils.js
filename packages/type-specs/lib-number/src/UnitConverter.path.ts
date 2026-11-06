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

import * as Lib from '@litert/utils-number/class/UnitConverter';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

type IUnitName = 'B' | 'KiB';

/**
 * Preserve the selected unit domain across constructors, options and conversion.
 *
 * @covers @litert/utils-number/class/UnitConverter#UnitConverter
 * @covers @litert/utils-number/class/UnitConverter#IUnit
 * @covers @litert/utils-number/class/UnitConverter#IUnitConverterOptions
 */
export function caseUnitContracts(): void {

    const unit: Lib.IUnit<IUnitName> = { 'name': 'KiB', 'factor': 1024 };
    const options: Lib.IUnitConverterOptions<IUnitName> = { 'baseUnit': 'B', 'units': [unit] };
    const converter = new Lib.UnitConverter<IUnitName>(options);
    const converted = converter.convert(2, 'KiB', 'B');
    const units = Lib.UnitConverter.makeUnitsByFactor<IUnitName>(['KiB'], 1024);
    const numeric = new Lib.UnitConverter({ 'baseUnit': 0, 'units': [{ 'name': 1, 'factor': 2 }] });
    expectExactType<number, typeof converted>();
    expectExactType<number, ReturnType<typeof numeric.convert>>();
    expectExactType<Array<Lib.IUnit<IUnitName>>, typeof units>();
    expectExactType<IUnitName, Lib.IUnit<IUnitName>['name']>();
    expectExactType<number, Lib.IUnit<IUnitName>['factor']>();
    expectExactType<IUnitName, Lib.IUnitConverterOptions<IUnitName>['baseUnit']>();
    expectExactType<Array<Lib.IUnit<IUnitName>>, Lib.IUnitConverterOptions<IUnitName>['units']>();
    // @ts-expect-error Conversions cannot name units outside the selected domain.
    converter.convert(2, 'MiB', 'B');
    // @ts-expect-error Conversion values must be numeric.
    converter.convert('2', 'KiB', 'B');
    // @ts-expect-error Constructors require their options.
    new Lib.UnitConverter();
    // @ts-expect-error Only string or numeric unit domains are supported.
    Lib.UnitConverter.makeUnitsByFactor([true], 2);
    // @ts-expect-error Unit factors must be numeric.
    const invalid: Lib.IUnit<IUnitName> = { 'name': 'B', 'factor': '1024' };
    void invalid;
}
