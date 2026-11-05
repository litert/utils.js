/* eslint-disable */
import * as NodeTest from 'node:test';
import * as NodeAssert from 'node:assert';
import { intersection } from './Intersection.js';

NodeTest.describe('Module Array - Function Intersection', () => {

    NodeTest.it('B-M-00001: Should return common values once in first-array order', () => {

        NodeAssert.deepStrictEqual(intersection([3, 2, 2, 1, 3], [2, 3, 3]), [3, 2]);
        NodeAssert.deepStrictEqual(intersection([1, 1, 1], [1, 1]), [1]);
        NodeAssert.deepStrictEqual(intersection([1, 1], [1, 1, 1]), [1]);
    });

    NodeTest.it('B-M-00002: Should retain the first object from a for each common key', () => {

        const first = { 'id': 2, 'name': 'first' };
        const duplicate = { 'id': 2, 'name': 'duplicate' };
        const next = { 'id': 1, 'name': 'next' };
        const a = Object.freeze([first, duplicate, next, { 'id': 3, 'name': 'absent' }]);
        const b = Object.freeze([
            { 'id': 1, 'name': 'other first' },
            { 'id': 2, 'name': 'other second' },
            { 'id': 2, 'name': 'other duplicate' }
        ]);
        const result = intersection(a, b, user => user.id);

        NodeAssert.strictEqual(result.length, 2);
        NodeAssert.strictEqual(result[0], first);
        NodeAssert.strictEqual(result[1], next);
        NodeAssert.notStrictEqual(result, a);
        NodeAssert.strictEqual(a.length, 4);
        NodeAssert.strictEqual(b.length, 3);
    });

    NodeTest.it('B-M-00003: Should accept a custom key generator for basic values', () => {

        NodeAssert.deepStrictEqual(
            intersection(['ALPHA', 'alpha', 'BETA', 'missing'], ['beta', 'Alpha'], word => word.toLowerCase()),
            ['ALPHA', 'BETA']
        );
    });

    NodeTest.it('B-M-00004: Should compare object references when makeKey is null', () => {

        const shared = { 'id': 1 };
        const distinct = { 'id': 1 };
        const result = intersection([distinct, shared, shared], [shared], null);

        NodeAssert.strictEqual(result.length, 1);
        NodeAssert.strictEqual(result[0], shared);
        NodeAssert.deepStrictEqual(intersection([distinct], [shared], null), []);
    });

    NodeTest.it('B-F-00001: Should reject invalid key generators even for empty inputs', () => {

        for (const makeKey of [false, 0, '', {}, []]) {

            NodeAssert.throws(() => intersection([], [], makeKey as never), {
                'name': 'TypeError',
                'message': 'makeKey must be a function, null or undefined'
            });
        }
    });

    NodeTest.it('B-F-00002: Should propagate key generator errors from either array', () => {

        const error = new Error('Cannot generate key');

        for (const failingValue of [1, 2]) {

            NodeAssert.throws(() => intersection([1], [2], value => {

                if (value === failingValue) {

                    throw error;
                }

                return value;
            }), cause => cause === error);
        }
    });

    NodeTest.it('B-F-00003: [BUG] Should validate array arguments before callbacks and fast paths', () => {

        const invalidInputs: Array<[string, unknown]> = [
            ['undefined', undefined],
            ['null', null],
            ['false', false],
            ['zero', 0],
            ['number', 1],
            ['empty string', ''],
            ['string', 'items'],
            ['object', {}],
            ['array-like object', { '0': 1, 'length': 1 }],
            ['Set', new Set([1])],
            ['typed array', new Uint8Array([1])]
        ];
        let calls = 0;
        const callback = (): never => {

            calls++;
            throw new Error('Invalid arrays must not invoke callbacks');
        };

        for (const [label, input] of invalidInputs) {

            for (const suppliedCallback of [undefined, callback, {}]) {

                NodeAssert.throws(() => intersection(input as never, [], suppliedCallback as never), {
                    'name': 'TypeError',
                    'message': 'a and b must be arrays'
                }, `${label}: a validation must precede callbacks and fast paths`);
                NodeAssert.throws(() => intersection([], input as never, suppliedCallback as never), {
                    'name': 'TypeError',
                    'message': 'a and b must be arrays'
                }, `${label}: b validation must precede callbacks and fast paths`);
            }

            NodeAssert.throws(() => intersection(input as never, input as never, {} as never), {
                'name': 'TypeError',
                    'message': 'a and b must be arrays'
            }, `${label}: invalid arrays must be rejected before the callback`);
        }

        NodeAssert.strictEqual(calls, 0);
    });

    NodeTest.it('B-E-00001: Should return a new empty array for empty or disjoint inputs', () => {

        const empty: readonly number[] = Object.freeze([]);

        NodeAssert.deepStrictEqual(intersection(empty, [1]), []);
        NodeAssert.deepStrictEqual(intersection([1], empty), []);
        NodeAssert.deepStrictEqual(intersection(empty, empty), []);
        NodeAssert.deepStrictEqual(intersection([1], [2]), []);
        NodeAssert.notStrictEqual(intersection(empty, empty), empty);
    });

    NodeTest.it('B-E-00002: Should use SameValueZero without coercing primitive keys', () => {

        const sharedSymbol = Symbol('shared');
        const distinctSymbol = Symbol('shared');
        const a = [NaN, NaN, -0, 0, undefined, null, false, 1, '1', 1n, sharedSymbol, distinctSymbol];
        const b = [sharedSymbol, 1n, '1', 1, false, null, undefined, 0, NaN];

        NodeAssert.deepStrictEqual(
            intersection(a, b),
            [NaN, -0, undefined, null, false, 1, '1', 1n, sharedSymbol]
        );
    });

    NodeTest.it('B-E-00003: Should support undefined and object keys without confusing missing keys', () => {

        const sharedKey = {};
        const first = { 'key': undefined };
        const second = { 'key': sharedKey };
        const missing = { 'key': {} };
        const result = intersection(
            [first, { 'key': undefined }, second, missing],
            [{ 'key': sharedKey }, { 'key': undefined }],
            value => value.key
        );

        NodeAssert.strictEqual(result.length, 2);
        NodeAssert.strictEqual(result[0], first);
        NodeAssert.strictEqual(result[1], second);
    });

    NodeTest.it('B-E-00004: Should not replace an undefined representative with a later value', () => {

        NodeAssert.deepStrictEqual(intersection([undefined, 1], [2], () => null), [undefined]);
    });

    NodeTest.it('B-M-00005: Should preserve readonly element types and reject implicit object equality', () => {

        const basic: number[] = intersection(Object.freeze([1, 2]), Object.freeze([2, 3]), undefined);
        const objects = Object.freeze([{ 'id': 1 }]);
        const keyed: typeof objects[number][] = intersection(objects, objects, user => user.id);
        const referenced: typeof objects[number][] = intersection(objects, objects, null);

        NodeAssert.deepStrictEqual(basic, [2]);
        NodeAssert.strictEqual(keyed[0], objects[0]);
        NodeAssert.strictEqual(referenced[0], objects[0]);

        // @ts-expect-error Object inputs require an explicit equality choice.
        intersection(objects, objects);
        // @ts-expect-error A pairwise comparator is not a key generator.
        intersection([1], [1], (left: number, right: number) => left === right);
    });
});
