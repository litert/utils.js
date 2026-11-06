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

import * as Lib from '@litert/utils-string/functions/IsEmailAddress';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

interface IEmailOptions {

    maxLength?: number;
    domains?: string[];
}

/**
 * Accept optional domain and length constraints and produce a boolean.
 *
 * @covers @litert/utils-string/functions/IsEmailAddress#isEmailAddress
 * @covers @litert/utils-string/functions/IsEmailAddress#IEmailValidationOptions
 */
export function caseEmailOptions(): void {

    const options: Lib.IEmailValidationOptions = { 'domains': ['example.com'], 'maxLength': 100 };
    const defaults: Lib.IEmailValidationOptions = {};
    const plain = Lib.isEmailAddress('user@example.com');
    const constrained = Lib.isEmailAddress('user@example.com', options);
    expectExactType<boolean, typeof plain>();
    expectExactType<boolean, typeof constrained>();
    expectExactType<IEmailOptions, Lib.IEmailValidationOptions>();
    void defaults;
    // @ts-expect-error Email addresses must be strings.
    Lib.isEmailAddress(1);
    // @ts-expect-error Allowed domains must be strings.
    Lib.isEmailAddress('user@example.com', { 'domains': [1] });
    // @ts-expect-error The maximum length must be numeric.
    Lib.isEmailAddress('user@example.com', { 'maxLength': '100' });
}
