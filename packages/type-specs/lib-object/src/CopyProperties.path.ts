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

import * as Lib from '@litert/utils-object/functions/CopyProperties';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

interface IProfile {

    id: number;
    name: string;
}

/**
 * Accept partial sources and restrict selected keys to the destination.
 *
 * @covers @litert/utils-object/functions/CopyProperties#copyProperties
 */
export function caseSelectedProperties(): void {

    const destination: IProfile = { 'id': 1, 'name': 'old' };
    const result = Lib.copyProperties(destination, { 'name': 'new' }, ['name']);
    Lib.copyProperties<IProfile>(destination, {}, ['id']);
    expectExactType<void, typeof result>();
    // @ts-expect-error Selected properties must belong to the destination.
    Lib.copyProperties(destination, {}, ['missing']);
    // @ts-expect-error Source properties must match the destination value types.
    Lib.copyProperties(destination, { 'id': 'wrong' }, ['id']);
}
