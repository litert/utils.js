/* eslint-disable */
import * as NodeTest from 'node:test';
import * as NodeAssert from 'node:assert';
import { equals } from './Equals.js';

NodeTest.describe('Module Array - Function Equals', () => {

    NodeTest.it('B-M-00001: Should require matching lengths, order and duplicate positions', () => {

        NodeAssert.strictEqual(equals([1, 2, 2], [1, 2, 2]), true);
        NodeAssert.strictEqual(equals([1, 2], [2, 1]), false);
        NodeAssert.strictEqual(equals([1, 1, 2], [1, 2, 2]), false);
        NodeAssert.strictEqual(equals([1, 2], [1, 3]), false);
        NodeAssert.strictEqual(equals([1, 2], [1, 2, 2]), false);
    });

    NodeTest.it('B-M-00002: Should compare corresponding objects with a supplied comparator', () => {

        const a = Object.freeze([Object.freeze({ 'id': 1 }), Object.freeze({ 'id': 2 })]);
        const b = Object.freeze([Object.freeze({ 'id': 1 }), Object.freeze({ 'id': 2 })]);
        const pairs: Array<[number, number]> = [];

        NodeAssert.strictEqual(equals(a, b, (x, y) => {

            pairs.push([x.id, y.id]);
            return x.id === y.id;
        }), true);
        NodeAssert.deepStrictEqual(pairs, [[1, 1], [2, 2]]);
        NodeAssert.strictEqual(equals(a, [b[1], b[0]], (x, y) => x.id === y.id), false);
        NodeAssert.deepStrictEqual(a, [{ 'id': 1 }, { 'id': 2 }]);
        NodeAssert.deepStrictEqual(b, [{ 'id': 1 }, { 'id': 2 }]);
    });

    NodeTest.it('B-M-00003: Should support custom comparison for basic values with a first', () => {

        const pairs: Array<[string, string]> = [];

        NodeAssert.strictEqual(equals(['ALPHA', 'BETA'], ['alpha', 'beta'], (x, y) => {

            pairs.push([x, y]);
            return x.toLowerCase() === y;
        }), true);
        NodeAssert.deepStrictEqual(pairs, [['ALPHA', 'alpha'], ['BETA', 'beta']]);
    });

    NodeTest.it('B-M-00004: Should compare object references when compare is null', () => {

        const shared = { 'id': 1 };

        NodeAssert.strictEqual(equals([shared, shared], [shared, shared], null), true);
        NodeAssert.strictEqual(equals([shared], [{ 'id': 1 }], null), false);
    });

    NodeTest.it('B-M-00005: Should not invoke compare when lengths differ', () => {

        let calls = 0;
        const compare = (): boolean => {

            calls++;
            throw new Error('Must not compare unequal lengths');
        };

        NodeAssert.strictEqual(equals([1], [1, 2], compare), false);
        NodeAssert.strictEqual(equals([1, 2], [1], compare), false);
        NodeAssert.strictEqual(equals([], [1], compare), false);
        NodeAssert.strictEqual(equals([1], [], compare), false);
        NodeAssert.strictEqual(equals([1], [1, 2], null), false);
        NodeAssert.strictEqual(equals([1, 2], [1], undefined), false);
        NodeAssert.strictEqual(calls, 0);
    });

    NodeTest.it('B-M-00006: Should stop at the first unequal corresponding pair', () => {

        const pairs: Array<[number, number]> = [];

        NodeAssert.strictEqual(equals([1, 2, 3], [1, 9, 3], (x, y) => {

            pairs.push([x, y]);
            return x === y;
        }), false);
        NodeAssert.deepStrictEqual(pairs, [[1, 1], [2, 9]]);
    });

    NodeTest.it('B-F-00001: [BUG] Should reject invalid comparators before any length-based return', () => {

        const arrays: Array<[readonly number[], readonly number[]]> = [
            [[], []],
            [[1], [1]],
            [[], [1]],
            [[1], []],
            [[1], [1, 2]],
            [[1, 2], [1]]
        ];

        for (const compare of [false, 0, '', {}, []]) {

            for (const [a, b] of arrays) {

                NodeAssert.throws(() => equals(a, b, compare as never), {
                    'name': 'TypeError',
                    'message': 'compare must be a function, null or undefined'
                });
            }
        }
    });

    NodeTest.it('B-F-00002: Should propagate comparator exceptions', () => {

        const error = new Error('Cannot compare');

        NodeAssert.throws(() => equals([1], [1], () => {

            throw error;
        }), cause => cause === error);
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

                NodeAssert.throws(() => equals(input as never, [], suppliedCallback as never), {
                    'name': 'TypeError',
                    'message': 'a and b must be arrays'
                }, `${label}: a validation must precede callbacks and fast paths`);
                NodeAssert.throws(() => equals([], input as never, suppliedCallback as never), {
                    'name': 'TypeError',
                    'message': 'a and b must be arrays'
                }, `${label}: b validation must precede callbacks and fast paths`);
            }

            NodeAssert.throws(() => equals(input as never, input as never, {} as never), {
                'name': 'TypeError',
                    'message': 'a and b must be arrays'
            }, `${label}: invalid arrays must be rejected before the callback`);
        }

        NodeAssert.strictEqual(calls, 0);
    });

    NodeTest.it('B-E-00001: Should consider empty arrays equal without invoking compare', () => {

        NodeAssert.strictEqual(equals([], []), true);
        NodeAssert.strictEqual(equals([], [], null), true);
        NodeAssert.strictEqual(equals([], [], () => {

            NodeAssert.fail('Empty arrays must not invoke compare');
        }), true);
    });

    NodeTest.it('B-E-00002: Should use SameValueZero without coercing basic values', () => {

        const shared = Symbol('shared');

        NodeAssert.strictEqual(
            equals(
                [NaN, -0, null, undefined, false, 1n, shared],
                [NaN, 0, null, undefined, false, 1n, shared]
            ),
            true
        );
        NodeAssert.strictEqual(equals<number | string>([1], ['1']), false);
        NodeAssert.strictEqual(equals([Symbol('shared')], [Symbol('shared')]), false);
        NodeAssert.strictEqual(equals([NaN], [0]), false);
    });

    NodeTest.it('B-E-00003: Should still use compare when both inputs are the same array', () => {

        const values = [1];

        NodeAssert.strictEqual(equals(values, values, () => false), false);
    });

    NodeTest.it('B-E-00004: Should compare sparse positions as undefined', () => {

        const sparse = new Array<undefined>(2);
        let calls = 0;

        NodeAssert.strictEqual(equals(sparse, [undefined, undefined]), true);
        NodeAssert.strictEqual(equals(sparse, [undefined, undefined], (x, y) => {

            calls++;
            return x === y;
        }), true);
        NodeAssert.strictEqual(calls, 2);
    });

    NodeTest.it('B-M-00007: Should enforce optional comparison only for basic values through overloads', () => {

        const basic: boolean = equals(Object.freeze([1, 2]), Object.freeze([1, 2]), undefined);
        const objects = Object.freeze([{ 'id': 1 }]);
        const compared: boolean = equals(objects, objects, (x, y) => x.id === y.id);

        NodeAssert.strictEqual(basic, true);
        NodeAssert.strictEqual(compared, true);

        // @ts-expect-error Object arrays require explicit comparison.
        equals(objects, objects);
        // @ts-expect-error Explicit undefined must not bypass the required object comparator.
        equals(objects, objects, undefined);
        // @ts-expect-error The comparator must return a boolean.
        equals([1], [1], (x, y) => x - y);
    });
});
