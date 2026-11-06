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

import * as Lib from '@litert/utils-string/functions/ToChunks';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Keep both chunking directions typed as string arrays.
 *
 * @covers @litert/utils-string/functions/ToChunks#toChunks
 * @covers @litert/utils-string/functions/ToChunks#toChunksBackward
 */
export function caseChunkDirections(): void {

    const forward = Lib.toChunks('abcdefgh', 3);
    const backward = Lib.toChunksBackward('abcdefgh', 3);
    expectExactType<string[], typeof forward>();
    expectExactType<string[], typeof backward>();
    // @ts-expect-error Chunk sizes must be numeric.
    Lib.toChunks('abcdefgh', '3');
    // @ts-expect-error Input must be textual.
    Lib.toChunksBackward(123, 3);
    // @ts-expect-error Chunk size is required.
    Lib.toChunks('abcdefgh');
    // @ts-expect-error Chunk size is required in the backward variant.
    Lib.toChunksBackward('abcdefgh');
}
