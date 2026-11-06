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

import * as Lib from '@litert/utils-object/functions/DeepFreeze';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

interface IFrozen {

    readonly settings: { readonly enabled: boolean; };
    readonly ids: readonly number[];
}

/**
 * Make nested objects and arrays readonly in the result type.
 *
 * @covers @litert/utils-object/functions/DeepFreeze#deepFreeze
 */
export function caseReadonlyResults(): void {

    const frozen = Lib.deepFreeze({ 'settings': { 'enabled': true }, 'ids': [1, 2] });
    expectExactType<IFrozen, typeof frozen>();
    // @ts-expect-error Nested properties become readonly.
    frozen.settings.enabled = false;
    // @ts-expect-error Nested arrays cannot be appended to.
    frozen.ids.push(3);
    // @ts-expect-error Null is outside the object generic constraint.
    Lib.deepFreeze(null);
}
