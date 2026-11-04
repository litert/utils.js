/* eslint-disable */
import * as NodeTest from 'node:test';
import * as NodeAssert from 'node:assert/strict';
import { UtilityError } from '@litert/utils-ts-types';
import * as E from './Errors.js';

const cases = [
    {
        'id': 'B-M-00001',
        'ErrorClass': E.E_INVALID_EVENT_LISTENER,
        'name': 'invalid_event_listener',
        'message': 'The event listener must be a function.'
    },
    {
        'id': 'B-M-00002',
        'ErrorClass': E.E_INVALID_MAX_LISTENERS,
        'name': 'invalid_max_listeners',
        'message': 'The listener limit must be a non-negative safe integer or Infinity.'
    },
    {
        'id': 'B-M-00003',
        'ErrorClass': E.E_INVALID_EVENT_OPTIONS,
        'name': 'invalid_event_options',
        'message': 'The event options are invalid.'
    },
    {
        'id': 'B-M-00004',
        'ErrorClass': E.E_INVALID_EVENT_SOURCE,
        'name': 'invalid_event_source',
        'message': 'The event source must provide once and removeListener methods.'
    },
    {
        'id': 'B-M-00005',
        'ErrorClass': E.E_UNHANDLED_ERROR_EVENT,
        'name': 'unhandled_error_event',
        'message': 'An error event was emitted without any error listener.'
    },
    {
        'id': 'B-M-00006',
        'ErrorClass': E.E_MAX_LISTENERS_EXCEEDED,
        'name': 'max_listeners_exceeded',
        'message': 'The event listener count exceeds the configured limit.'
    }
] as const;

NodeTest.describe('EventEmitter utility errors', () => {

    for (const item of cases) {

        NodeTest.it(`${item.id}: ${item.name} preserves its error contract`, () => {

            const error = new item.ErrorClass();
            NodeAssert.ok(error instanceof item.ErrorClass);
            NodeAssert.ok(error instanceof UtilityError);
            NodeAssert.ok(error instanceof Error);
            NodeAssert.equal(error.name, item.name);
            NodeAssert.equal(error.message, item.message);
            NodeAssert.deepEqual(error.context, {});
            NodeAssert.equal(error.origin, null);
            const context = { 'eventName': Symbol('event'), 'value': 4 };
            const origin = new Error('origin');
            const contextual = new item.ErrorClass(context, origin);
            NodeAssert.deepEqual(contextual.context, context);
            NodeAssert.equal(contextual.origin, origin);
            NodeAssert.equal(contextual.name, item.name);
            NodeAssert.equal(contextual.message, item.message);
            const explicitNull = new item.ErrorClass(context, null);
            NodeAssert.equal(explicitNull.origin, null);
            NodeAssert.notEqual(error.context, new item.ErrorClass().context);
        });
    }
});
