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

import { type IDict, UtilityError } from '@litert/utils-ts-types';

/**
 * Indicates that a registered or removed listener is not a function.
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
export class E_INVALID_EVENT_LISTENER extends UtilityError {

    public constructor(ctx: IDict = {}, origin: unknown = null) {

        super('invalid_event_listener', 'The event listener must be a function.', ctx, origin);
    }
}

/**
 * Indicates that a listener limit is not a non-negative safe integer or Infinity.
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
export class E_INVALID_MAX_LISTENERS extends UtilityError {

    public constructor(ctx: IDict = {}, origin: unknown = null) {

        super('invalid_max_listeners', 'The listener limit must be a non-negative safe integer or Infinity.', ctx, origin);
    }
}

/**
 * Indicates that emitter construction or event-wait options are invalid.
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
export class E_INVALID_EVENT_OPTIONS extends UtilityError {

    public constructor(ctx: IDict = {}, origin: unknown = null) {

        super('invalid_event_options', 'The event options are invalid.', ctx, origin);
    }
}

/**
 * Indicates that an event-wait source lacks once or removeListener methods.
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
export class E_INVALID_EVENT_SOURCE extends UtilityError {

    public constructor(ctx: IDict = {}, origin: unknown = null) {

        super('invalid_event_source', 'The event source must provide once and removeListener methods.', ctx, origin);
    }
}

/**
 * Indicates that an error event without a listener contains a non-Error payload.
 *
 * The original payload is available as origin. Error instances are thrown
 * directly instead of being wrapped in this exception.
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
export class E_UNHANDLED_ERROR_EVENT extends UtilityError {

    public constructor(ctx: IDict = {}, origin: unknown = null) {

        super('unhandled_error_event', 'An error event was emitted without any error listener.', ctx, origin);
    }
}

/**
 * Reports that an event has exceeded its soft listener limit.
 *
 * The warning does not prevent registration. Its context identifies the emitter,
 * event, listener count and configured limit.
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
export class E_MAX_LISTENERS_EXCEEDED extends UtilityError {

    public constructor(ctx: IDict = {}, origin: unknown = null) {

        super('max_listeners_exceeded', 'The event listener count exceeds the configured limit.', ctx, origin);
    }
}
