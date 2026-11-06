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

import * as Lib from '@litert/utils';
import * as Expected from '@litert/utils-flow-control';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Verify flat bundle exports correspond to their original partial exports.
 * Detailed API contracts are checked in the partial specification package.
 *
 * @covers @litert/utils#tryCatch
 * @covers @litert/utils#useValueOr
 * @covers @litert/utils#ITryCatchOptions
 * @covers @litert/utils#ITryCatchResult
 */
export function caseFlowControlReExports(): void {

    expectExactType<typeof Expected.tryCatch, typeof Lib.tryCatch>();
    expectExactType<typeof Expected.useValueOr, typeof Lib.useValueOr>();
    expectExactType<Expected.ITryCatchOptions<number, unknown, void>, Lib.ITryCatchOptions<number, unknown, void>>();
    expectExactType<Expected.ITryCatchResult<number, never, void>, Lib.ITryCatchResult<number, never, void>>();
}
