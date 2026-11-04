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

import * as iSleep from './_internal/sleep.js';

/**
 * Sleep until a time.
 *
 * > This function is safe even if the duration exceeds the maximum wait time
 * > of `2147483647 (0x7FFFFFFF)` milliseconds (approximately 24.8 days).
 *
 * @param timestamp  The time to sleep until, a millisecond timestamp.
 * @param signal     Optional abort signal.
 * @returns  A Promise that resolves when the time is reached.
 *
 * @example
 * ```ts
 * await sleepUntil(Date.now() + 1000);
 * ```
 */
export async function sleepUntil(timestamp: number, signal?: AbortSignal): Promise<void> {

    for (let now = Date.now(); now < timestamp; now = Date.now()) {

        await iSleep.doSleep(Math.min(timestamp - now, iSleep.MAX_SAFE_TIMEOUT), signal);
    }
}
