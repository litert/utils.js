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

import { E_ABORTED } from '../../Errors.js';

export function doSleep(delayMs: number, signal?: AbortSignal): Promise<void> {

    if (signal?.aborted) {

        return Promise.reject(new E_ABORTED());
    }

    return new Promise<void>((resolve, reject) => {

        const timer = setTimeout(() => {
            resolve();
            signal?.removeEventListener('abort', onAbort);
        }, delayMs);

        function onAbort(): void {
            clearTimeout(timer);
            reject(new E_ABORTED());
            signal?.removeEventListener('abort', onAbort);
        }

        if (signal) {

            signal.addEventListener('abort', onAbort, { once: true, });
        }
    });
}

export const MAX_SAFE_TIMEOUT = 0x7FFFFFFF;
