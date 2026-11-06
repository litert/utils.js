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

import * as Lib from '@litert/utils-string/functions/ParseBooleanValue';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

interface IParseOptions {

    mappings?: Record<string | number | symbol, boolean>;
    defaultValue?: boolean | undefined;
    caseSensitive?: boolean;
}

/**
 * Preserve optional parsing settings, default mappings and undefined results.
 *
 * @covers @litert/utils-string/functions/ParseBooleanValue#parseBooleanValue
 * @covers @litert/utils-string/functions/ParseBooleanValue#IParseBooleanValueOptions
 * @covers @litert/utils-string/functions/ParseBooleanValue#DEFAULT_BOOLEAN_VALUE_MAPPINGS
 */
export function caseBooleanMappings(): void {

    const options: Lib.IParseBooleanValueOptions = {
        'mappings': { 'enabled': true, 'disabled': false },
        'defaultValue': false,
        'caseSensitive': true,
    };
    const defaults: Lib.IParseBooleanValueOptions = {};
    const plain = Lib.parseBooleanValue('yes');
    const custom = Lib.parseBooleanValue('enabled', options);
    expectExactType<boolean | undefined, typeof plain>();
    expectExactType<boolean | undefined, typeof custom>();
    expectExactType<Record<string | number | symbol, boolean>, typeof Lib.DEFAULT_BOOLEAN_VALUE_MAPPINGS>();
    expectExactType<IParseOptions, Lib.IParseBooleanValueOptions>();
    void defaults;
    // @ts-expect-error Boolean parsing requires a string input.
    Lib.parseBooleanValue(true);
    // @ts-expect-error Mapping entries must be boolean.
    Lib.parseBooleanValue('yes', { 'mappings': { 'yes': 1 } });
    // @ts-expect-error The fallback is boolean or undefined.
    Lib.parseBooleanValue('yes', { 'defaultValue': 'yes' });
}
