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

import * as Lib from '@litert/utils-object/functions/PickProperties';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

interface IProfile {

    id: number;
    name: string;
}
interface ISelected {

    id: number;
}

/**
 * Preserve known object keys and selected result types.
 *
 * @covers @litert/utils-object/functions/PickProperties#pickProperties
 */
export function casePropertyKeys(): void {

    const profile: IProfile = { 'id': 1, 'name': 'invoice' };
    const result = Lib.pickProperties(profile, ['id']);
    expectExactType<ISelected, typeof result>();

    // @ts-expect-error Only known keys can be selected.
    Lib.pickProperties(profile, ['missing']);

    const empty = Lib.pickProperties(null, []);
    expectExactType<Pick<null, never>, typeof empty>();
}
