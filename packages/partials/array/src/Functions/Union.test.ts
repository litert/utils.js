/* eslint-disable */
import * as NodeTest from 'node:test';
import * as NodeAssert from 'node:assert';
import type { IBasicType } from '@litert/utils-ts-types';
import { union } from './Union.js';

NodeTest.describe('Module Array - Function Union', () => {

    NodeTest.it('B-M-00001: Should return each value once in a-then-b order', () => {

        NodeAssert.deepStrictEqual(union([3, 2, 2], [2, 1, 1, 3, 4]), [3, 2, 1, 4]);
    });

    NodeTest.it('B-M-00002: Should preserve the first representative for each generated key', () => {

        const first = Object.freeze({ 'id': 2, 'name': 'first' });
        const extra = Object.freeze({ 'id': 1, 'name': 'extra' });
        const a = Object.freeze([first, { 'id': 2, 'name': 'duplicate in a' }]);
        const b = Object.freeze([
            { 'id': 2, 'name': 'duplicate in b' },
            extra,
            { 'id': 1, 'name': 'duplicate extra' }
        ]);
        const result = union(a, b, user => user.id);

        NodeAssert.strictEqual(result.length, 2);
        NodeAssert.strictEqual(result[0], first);
        NodeAssert.strictEqual(result[1], extra);
        NodeAssert.strictEqual(a.length, 2);
        NodeAssert.strictEqual(b.length, 3);
    });

    NodeTest.it('B-M-00003: Should support generated keys for basic values', () => {

        NodeAssert.deepStrictEqual(
            union(['ALPHA', 'alpha'], ['Alpha', 'BETA', 'beta'], word => word.toLowerCase()),
            ['ALPHA', 'BETA']
        );
    });

    NodeTest.it('B-M-00004: Should compare object references when makeKey is null', () => {

        const first = { 'id': 1 };
        const distinct = { 'id': 1 };
        const result = union([first, first], [distinct, first, distinct], null);

        NodeAssert.strictEqual(result.length, 2);
        NodeAssert.strictEqual(result[0], first);
        NodeAssert.strictEqual(result[1], distinct);
    });

    NodeTest.it('B-F-00001: Should reject invalid key generators before processing empty inputs', () => {

        for (const makeKey of [false, 0, '', {}, []]) {

            NodeAssert.throws(() => union([], [], makeKey as never), {
                'name': 'TypeError',
                'message': 'makeKey must be a function, null or undefined'
            });
        }
    });

    NodeTest.it('B-F-00002: Should propagate callback exceptions from either input', () => {

        const error = new Error('Cannot generate key');

        for (const failingValue of [1, 2]) {

            NodeAssert.throws(() => union([1], [2], value => {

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

                NodeAssert.throws(() => union(input as never, [], suppliedCallback as never), {
                    'name': 'TypeError',
                    'message': 'a and b must be arrays'
                }, `${label}: a validation must precede callbacks and fast paths`);
                NodeAssert.throws(() => union([], input as never, suppliedCallback as never), {
                    'name': 'TypeError',
                    'message': 'a and b must be arrays'
                }, `${label}: b validation must precede callbacks and fast paths`);
            }

            NodeAssert.throws(() => union(input as never, input as never, {} as never), {
                'name': 'TypeError',
                    'message': 'a and b must be arrays'
            }, `${label}: invalid arrays must be rejected before the callback`);
        }

        NodeAssert.strictEqual(calls, 0);
    });

    NodeTest.it('B-E-00001: Should return new arrays and deduplicate when either input is empty', () => {

        const empty: readonly number[] = Object.freeze([]);
        const values = Object.freeze([2, 2, 1]);

        NodeAssert.deepStrictEqual(union(empty, values), [2, 1]);
        NodeAssert.deepStrictEqual(union(values, empty), [2, 1]);
        NodeAssert.deepStrictEqual(union(empty, empty), []);
        NodeAssert.notStrictEqual(union(values, empty), values);
        NodeAssert.notStrictEqual(union(empty, empty), empty);
    });

    NodeTest.it('B-E-00002: Should use SameValueZero without coercing primitive keys', () => {

        const shared = Symbol('key');
        const distinct = Symbol('key');
        const a: IBasicType[] = [NaN, -0, undefined, null, false, 1, shared];
        const b: IBasicType[] = [NaN, 0, '1', 1n, shared, distinct];

        NodeAssert.deepStrictEqual(
            union(a, b),
            [NaN, -0, undefined, null, false, 1, shared, '1', 1n, distinct]
        );
    });

    NodeTest.it('B-E-00003: Should compare object keys by reference', () => {

        const sharedKey = {};
        const first = { 'key': sharedKey };
        const distinct = { 'key': {} };
        const result = union([first], [{ 'key': sharedKey }, distinct], value => value.key);

        NodeAssert.strictEqual(result.length, 2);
        NodeAssert.strictEqual(result[0], first);
        NodeAssert.strictEqual(result[1], distinct);
    });

    NodeTest.it('B-E-00004: Should preserve undefined and null representatives for generated keys', () => {

        NodeAssert.deepStrictEqual(union([undefined, 1], [2], () => undefined), [undefined]);
        NodeAssert.deepStrictEqual(union([null, 1], [2], () => null), [null]);
    });

    NodeTest.it('B-M-00005: Should infer readonly inputs and require explicit object equality', () => {

        const basic: number[] = union(Object.freeze([1]), Object.freeze([2]), undefined);
        const objects = Object.freeze([{ 'id': 1 }]);
        const keyed: typeof objects[number][] = union(objects, objects, user => user.id);
        const referenced: typeof objects[number][] = union(objects, objects, null);

        NodeAssert.deepStrictEqual(basic, [1, 2]);
        NodeAssert.strictEqual(keyed[0], objects[0]);
        NodeAssert.strictEqual(referenced[0], objects[0]);

        // @ts-expect-error Object inputs require an explicit equality choice.
        union(objects, objects);
        // @ts-expect-error A pairwise comparator is not a key generator.
        union([1], [1], (left: number, right: number) => left === right);
    });
});
