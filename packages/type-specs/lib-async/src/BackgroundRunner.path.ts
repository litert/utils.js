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

import * as Lib from '@litert/utils-async/class/BackgroundRunner';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Promise-returning callbacks, options, error event payload and void results retain their types.
 *
 * @covers @litert/utils-async/class/BackgroundRunner#BackgroundRunner
 * @covers @litert/utils-async/class/BackgroundRunner#IBackgroundRunnerEvents
 * @covers @litert/utils-async/class/BackgroundRunner#IBackgroundRunnerOptions
 * @covers @litert/utils-async/class/BackgroundRunner#DEFAULT_BG_RUNNER_WAIT_FN
 */
export function caseBackgroundRunner(): void {

    const opts: Lib.IBackgroundRunnerOptions = { waitFn: Lib.DEFAULT_BG_RUNNER_WAIT_FN };
    const runner = new Lib.BackgroundRunner(opts);
    const immediate = runner.run(async () => {});
    const later = runner.runLater(async () => {}, async () => {});
    expectExactType<void, typeof immediate>();
    expectExactType<void, typeof later>();
    runner.on('error', error => { expectExactType<unknown, typeof error>(); });
    const events: Lib.IBackgroundRunnerEvents = { error: [new Error()] };
    void events;
    // @ts-expect-error The callback must return a promise.
    runner.run(() => 1);
}

type IWait = () => Promise<void>;
interface IBackgroundOptions {

    waitFn?: IWait;
}

/**
 * Keep optional wait settings and the default constant typed as Promise<void> callbacks.
 *
 * @covers @litert/utils-async/class/BackgroundRunner#BackgroundRunner
 * @covers @litert/utils-async/class/BackgroundRunner#IBackgroundRunnerOptions
 * @covers @litert/utils-async/class/BackgroundRunner#DEFAULT_BG_RUNNER_WAIT_FN
 * @covers @litert/utils-async/class/BackgroundRunner#IBackgroundRunnerEvents
 */
export function caseBackgroundWaitContracts(): void {

    expectExactType<IWait, typeof Lib.DEFAULT_BG_RUNNER_WAIT_FN>();
    expectExactType<IBackgroundOptions, Lib.IBackgroundRunnerOptions>();
    expectExactType<[error: unknown], Lib.IBackgroundRunnerEvents['error']>();
    const runner = new Lib.BackgroundRunner();
    const result = runner.runLater(async () => {});
    expectExactType<void, typeof result>();
    // @ts-expect-error Wait factories must return Promise<void>.
    new Lib.BackgroundRunner({ 'waitFn': () => 1 });
    // @ts-expect-error Explicit wait overrides must return Promise<void>.
    runner.runLater(async () => {}, () => 1);
    // @ts-expect-error The delayed callback must return Promise<void>.
    runner.runLater(() => 1);
}
