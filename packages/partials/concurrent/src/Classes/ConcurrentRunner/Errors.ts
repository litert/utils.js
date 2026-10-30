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

import { UtilityError, type IDict } from '@litert/utils-ts-types';

/**
 * The error thrown when a full runner cannot admit a task without waiting.
 */
export const E_CONCURRENCY_LIMITED = class extends UtilityError {

    /**
     * Describe a full runner.
     *
     * @param context Diagnostic details, such as the configured concurrency.
     * @param origin An optional underlying failure.
     */
    public constructor(context: IDict, origin: unknown = null) {

        super('concurrency_limited', 'The concurrency limit has been reached.', context, origin);
    }
};

/**
 * The first argument of run must be a function.
 */
export const E_INVALID_CONCURRENT_RUNNER_INPUT = class extends UtilityError {

    /**
     * Describe the invalid input with diagnostic context.
     *
     * @param context The argument and its expected format.
     * @param origin An optional underlying failure.
     */
    public constructor(context: IDict, origin: unknown = null) {

        super('invalid_concurrent_runner_input', 'The concurrent runner input must be a function.', context, origin);
    }
};

/**
 * A constructor, run option or setter value is invalid.
 */
export const E_INVALID_CONCURRENT_RUNNER_OPTIONS = class extends UtilityError {

    /**
     * Describe the invalid input with diagnostic context.
     *
     * @param context The argument and its expected format.
     * @param origin An optional underlying failure.
     */
    public constructor(context: IDict, origin: unknown = null) {

        super('invalid_concurrent_runner_options', 'The concurrent runner options are invalid.', context, origin);
    }
};
