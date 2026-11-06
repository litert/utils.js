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

import * as Lib from '@litert/utils-array/functions/ToChunks';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Chunking readonly literal arrays preserves the element union and requires a numeric size.
 *
 * @covers @litert/utils-array/functions/ToChunks#toChunks
 */
export function caseToChunks(): void {

    const chunks = Lib.toChunks(['one', 'two'] as const, 2);
    expectExactType<Array<Array<'one' | 'two'>>, typeof chunks>();
    // @ts-expect-error Chunk size must be numeric.
    Lib.toChunks([1], '2');
}
