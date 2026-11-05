/* eslint-disable */
import * as NodeTest from 'node:test';
import * as NodeAssert from 'node:assert';
import { diff } from './Diff.js';

NodeTest.describe('Module Array - Function Diff', () => {

    NodeTest.it('B-M-00001: Should return unique keys from a absent from b in a order', () => {

        NodeAssert.deepStrictEqual(diff([3, 2, 2, 1, 3], [2, 4]), [3, 1]);
        NodeAssert.deepStrictEqual(diff([2, 4], [3, 2, 2, 1, 3]), [4]);
    });

    NodeTest.it('B-M-00002: Should retain the first representative for every remaining key', () => {

        const first = Object.freeze({ 'id': 2, 'name': 'first' });
        const last = Object.freeze({ 'id': 3, 'name': 'last' });
        const a = Object.freeze([
            first,
            { 'id': 2, 'name': 'duplicate' },
            { 'id': 1, 'name': 'excluded' },
            last
        ]);
        const b = Object.freeze([{ 'id': 1, 'name': 'other' }, { 'id': 1, 'name': 'duplicate' }]);
        const result = diff(a, b, user => user.id);

        NodeAssert.strictEqual(result.length, 2);
        NodeAssert.strictEqual(result[0], first);
        NodeAssert.strictEqual(result[1], last);
        NodeAssert.strictEqual(a.length, 4);
        NodeAssert.strictEqual(b.length, 2);
    });

    NodeTest.it('B-M-00003: Should support generated keys for basic values', () => {

        NodeAssert.deepStrictEqual(
            diff(['ALPHA', 'alpha', 'BETA', 'beta'], ['Alpha'], word => word.toLowerCase()),
            ['BETA']
        );
    });

    NodeTest.it('B-M-00004: Should compare object references when makeKey is null', () => {

        const excluded = { 'id': 1 };
        const distinct = { 'id': 1 };
        const result = diff([excluded, distinct, distinct], [excluded], null);

        NodeAssert.strictEqual(result.length, 1);
        NodeAssert.strictEqual(result[0], distinct);
    });

    NodeTest.it('B-F-00001: Should reject invalid key generators before processing empty inputs', () => {

        for (const makeKey of [false, 0, '', {}, []]) {

            NodeAssert.throws(() => diff([], [], makeKey as never), {
                'name': 'TypeError',
                'message': 'makeKey must be a function, null or undefined'
            });
        }
    });

    NodeTest.it('B-F-00002: Should propagate callback exceptions from either input', () => {

        const error = new Error('Cannot generate key');

        for (const failingValue of [1, 2]) {

            NodeAssert.throws(() => diff([1], [2], value => {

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

                NodeAssert.throws(() => diff(input as never, [], suppliedCallback as never), {
                    'name': 'TypeError',
                    'message': 'a and b must be arrays'
                }, `${label}: a validation must precede callbacks and fast paths`);
                NodeAssert.throws(() => diff([], input as never, suppliedCallback as never), {
                    'name': 'TypeError',
                    'message': 'a and b must be arrays'
                }, `${label}: b validation must precede callbacks and fast paths`);
            }

            NodeAssert.throws(() => diff(input as never, input as never, {} as never), {
                'name': 'TypeError',
                    'message': 'a and b must be arrays'
            }, `${label}: invalid arrays must be rejected before the callback`);
        }

        NodeAssert.strictEqual(calls, 0);
    });

    NodeTest.it('B-E-00001: Should handle empty arrays without skipping deduplication of a', () => {

        const empty: readonly number[] = Object.freeze([]);
        const values = Object.freeze([2, 2, 1]);

        NodeAssert.deepStrictEqual(diff(empty, values), []);
        NodeAssert.deepStrictEqual(diff(values, empty), [2, 1]);
        NodeAssert.deepStrictEqual(diff(empty, empty), []);
        NodeAssert.notStrictEqual(diff(values, empty), values);
        NodeAssert.notStrictEqual(diff(empty, empty), empty);
        NodeAssert.deepStrictEqual(diff(values, [1, 2]), []);
        NodeAssert.deepStrictEqual(diff(values, [3]), [2, 1]);
    });

    NodeTest.it('B-E-00002: Should use SameValueZero without coercing primitive keys', () => {

        const shared = Symbol('key');
        const distinct = Symbol('key');

        NodeAssert.deepStrictEqual(
            diff([NaN, NaN, -0, 0, undefined, null, false, 1, '1', 1n, shared, distinct], [NaN, 0, 1, shared]),
            [undefined, null, false, '1', 1n, distinct]
        );
        NodeAssert.deepStrictEqual(diff([-0, 0], []), [-0]);
    });

    NodeTest.it('B-E-00003: Should support undefined and reference-valued generated keys', () => {

        const sharedKey = {};
        const remaining = { 'key': {} };
        const result = diff(
            [{ 'key': undefined }, { 'key': sharedKey }, remaining, remaining],
            [{ 'key': undefined }, { 'key': sharedKey }],
            value => value.key
        );

        NodeAssert.strictEqual(result.length, 1);
        NodeAssert.strictEqual(result[0], remaining);
        NodeAssert.deepStrictEqual(diff([undefined, 1], [], () => null), [undefined]);
    });

    NodeTest.it('B-M-00005: Should infer readonly inputs and require explicit object equality', () => {

        const basic: number[] = diff(Object.freeze([1, 2]), Object.freeze([2]), undefined);
        const objects = Object.freeze([{ 'id': 1 }]);
        const keyed: typeof objects[number][] = diff(objects, [], user => user.id);
        const referenced: typeof objects[number][] = diff(objects, [], null);

        NodeAssert.deepStrictEqual(basic, [1]);
        NodeAssert.strictEqual(keyed[0], objects[0]);
        NodeAssert.strictEqual(referenced[0], objects[0]);

        // @ts-expect-error Object inputs require an explicit equality choice.
        diff(objects, objects);
        // @ts-expect-error A pairwise comparator is not a key generator.
        diff([1], [1], (left: number, right: number) => left === right);
    });
});
