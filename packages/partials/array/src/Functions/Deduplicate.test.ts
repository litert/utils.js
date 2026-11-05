/* eslint-disable */
import * as NodeTest from 'node:test';
import * as NodeAssert from 'node:assert';
import { deduplicate, type IDeduplicateFn } from './Deduplicate.js';
import type { IDeduplicateFn as IRootDeduplicateFn } from '../index.js';

NodeTest.describe('Module Array - Function Deduplicate', () => {

    // ─── Black-Box: Main Flow ────────────────────────────

    NodeTest.it('B-M-00001: Should deduplicate an array of numbers', () => {

        const input = [1, 2, 3, 2, 1, 4];
        const expected = [1, 2, 3, 4];

        const result = deduplicate(input);

        NodeAssert.deepStrictEqual(result, expected);
    });

    NodeTest.it('B-M-00002: Should deduplicate an array of strings', () => {

        const input = ['a', 'b', 'c', 'b', 'a', 'd'];
        const expected = ['a', 'b', 'c', 'd'];

        const result = deduplicate(input);

        NodeAssert.deepStrictEqual(result, expected);
    });

    NodeTest.it('B-M-00003: Should deduplicate an array of mixed basic types', () => {

        const input = [1, 'a', true, 1, 'a', false, null, undefined, null];
        const expected = [1, 'a', true, false, null, undefined];

        const result = deduplicate(input);

        NodeAssert.deepStrictEqual(result, expected);
    });

    NodeTest.it('B-M-00004: Should return all elements when there are no duplicates', () => {

        const input = [1, 2, 3, 4, 5];
        const result = deduplicate(input);

        NodeAssert.deepStrictEqual(result, [1, 2, 3, 4, 5]);
    });

    NodeTest.it('B-M-00005: Should deduplicate objects by reference by default', () => {

        const obj1 = { id: 1 };
        const obj2 = { id: 2 };
        const input = [obj1, obj2, obj1, obj2];
        const expected = [obj1, obj2];

        // Explicitly passing null to match the overload for complex types if needed,
        // or relying on default behavior if type inference works.
        // The signature for complex types requires makeKey to be null or a function if we want to call it specifically,
        // but the implementation handles optional makeKey.
        // However, looking at the overload:
        // <T extends IAdvancedType>(items: readonly T[], makeKey: null | ((v: T) => any)): T[];
        // If I call deduplicate([obj]) without 2nd arg, it might match the first overload if T is not constrained enough
        // or fail compilation if T extends IAdvancedType is strictly enforced and different from IBasicType.
        // IBasicType usually excludes object.
        // Let's pass null to be safe and explicit as per the doc comment example.

        const result = deduplicate(input, null);

        NodeAssert.deepStrictEqual(result, expected);
    });

    NodeTest.it('B-M-00006: Should not deduplicate distinct objects with same content by default', () => {

        const input = [{ id: 1 }, { id: 1 }];
        // Since they are different references, they should both be kept.
        const result = deduplicate(input, null);

        NodeAssert.strictEqual(result.length, 2);
        NodeAssert.deepStrictEqual(result, input);
    });

    NodeTest.it('B-M-00007: Should deduplicate objects using a key generation function', () => {

        const input = [
            { id: 1, val: 'a' },
            { id: 2, val: 'b' },
            { id: 1, val: 'c' }, // Duplicate id
            { id: 3, val: 'd' }
        ];

        const expected = [
            { id: 1, val: 'a' },
            { id: 2, val: 'b' },
            { id: 3, val: 'd' }
        ];

        const result = deduplicate(input, (item) => item.id);

        NodeAssert.deepStrictEqual(result, expected);
    });

    NodeTest.it('B-M-00008: Should deduplicate objects using a composite key', () => {

        const input = [
            { x: 1, y: 1 },
            { x: 1, y: 2 },
            { x: 1, y: 1 }, // Duplicate
            { x: 2, y: 1 }
        ];

        const expected = [
            { x: 1, y: 1 },
            { x: 1, y: 2 },
            { x: 2, y: 1 }
        ];

        const result = deduplicate(input, (item) => `${item.x},${item.y}`);

        NodeAssert.deepStrictEqual(result, expected);
    });

    NodeTest.it('B-M-00009: Should retain the deprecated callable type and both overloads', () => {

        const legacy: IDeduplicateFn = deduplicate;
        const rootLegacy: IRootDeduplicateFn = legacy;
        const current: typeof deduplicate = rootLegacy;
        const basic: number[] = legacy(Object.freeze([1, 2, 1]));
        const objects = Object.freeze([{ 'id': 1 }, { 'id': 1 }]);
        const keyed: typeof objects[number][] = rootLegacy(objects, value => value.id);
        const referenced: typeof objects[number][] = current([objects[0], objects[0]], null);

        NodeAssert.deepStrictEqual(basic, [1, 2]);
        NodeAssert.strictEqual(keyed.length, 1);
        NodeAssert.strictEqual(keyed[0], objects[0]);
        NodeAssert.deepStrictEqual(referenced, [objects[0]]);
    });

    // ─── Black-Box: Failure Flow ─────────────────────────

    NodeTest.it('B-F-00001: Should propagate key-generator exceptions without wrapping them', () => {

        const error = new Error('Cannot generate key');

        NodeAssert.throws(() => deduplicate([1, 2], () => {

            throw error;
        }), cause => cause === error);
    });

    NodeTest.it('B-F-00002: [BUG] Should validate items before callbacks or empty-input handling', () => {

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
        const makeKey = (): never => {

            calls++;
            throw new Error('Invalid items must not invoke makeKey');
        };

        for (const [label, input] of invalidInputs) {

            for (const callback of [undefined, makeKey, {}]) {

                NodeAssert.throws(() => deduplicate(input as never, callback as never), {
                    'name': 'TypeError',
                    'message': 'items must be an array'
                }, `${label}: items validation must precede callback validation`);
            }
        }

        NodeAssert.strictEqual(calls, 0);
    });

    NodeTest.it('B-F-00003: [BUG] Should reject invalid makeKey values even for empty arrays', () => {

        const invalidCallbacks: Array<[string, unknown]> = [
            ['false', false],
            ['true', true],
            ['zero', 0],
            ['number', 1],
            ['empty string', ''],
            ['string', 'makeKey'],
            ['object', {}],
            ['array', []],
            ['symbol', Symbol('makeKey')],
            ['bigint', 1n]
        ];

        for (const [label, makeKey] of invalidCallbacks) {

            for (const items of [[], [1]]) {

                NodeAssert.throws(() => deduplicate(items, makeKey as never), {
                    'name': 'TypeError',
                    'message': 'makeKey must be a function, null or undefined'
                }, `${label}: makeKey must be validated for items.length=${items.length}`);
            }
        }
    });

    NodeTest.it('B-M-00010: Should retain null and undefined key selection with real arrays', () => {

        const shared = { 'id': 1 };

        NodeAssert.deepStrictEqual(deduplicate([1, 1, 2], undefined), [1, 2]);
        NodeAssert.deepStrictEqual(deduplicate([shared, shared], null), [shared]);
        NodeAssert.deepStrictEqual(deduplicate([], undefined), []);
        NodeAssert.deepStrictEqual(deduplicate([], null), []);
    });

    // ─── Black-Box: Edge Cases ───────────────────────────

    NodeTest.it('B-E-00001: Should handle an empty array', () => {

        const input: number[] = [];
        const expected: number[] = [];

        const result = deduplicate(input);

        NodeAssert.deepStrictEqual(result, expected);
    });

    NodeTest.it('B-E-00002: Should handle an array with a single element', () => {

        const input = [1];
        const expected = [1];

        const result = deduplicate(input);

        NodeAssert.deepStrictEqual(result, expected);
    });

    NodeTest.it('B-E-00003: Should handle an array where all elements are duplicates', () => {

        const input = [1, 1, 1, 1];
        const expected = [1];

        const result = deduplicate(input);

        NodeAssert.deepStrictEqual(result, expected);
    });

    NodeTest.it('B-E-00004: Should deduplicate NaN values using Set semantics', () => {

        const result = deduplicate([NaN, 1, NaN, 2]);

        NodeAssert.strictEqual(result.length, 3);
        NodeAssert.ok(Number.isNaN(result[0]));
        NodeAssert.strictEqual(result[1], 1);
        NodeAssert.strictEqual(result[2], 2);
    });

    NodeTest.it('B-E-00005: Should handle makeKey returning undefined', () => {
        // If makeKey returns undefined, all items map to undefined key.
        // Only the first one should be kept.
        const input = [1, 2, 3];
        const result = deduplicate(input, () => undefined);

        NodeAssert.deepStrictEqual(result, [1]);
    });

    NodeTest.it('B-E-00006: Should handle makeKey returning objects (Map supports object keys)', () => {

        const keyObj = { k: 'key' };
        const input = ['a', 'b', 'c'];
        // If all map to same object ref
        const result = deduplicate(input, () => keyObj);

        NodeAssert.deepStrictEqual(result, ['a']);
    });

    NodeTest.it('B-E-00007: Should handle makeKey returning distinct objects', () => {

        const input = ['a', 'a', 'b'];
        // Key is new object each time -> distinct keys
        const result = deduplicate(input, (i) => ({ val: i }));

        // Map keys are compared by reference. {val:'a'} !== {val:'a'}.
        // So duplicates in input won't be detected if key function returns new objects.
        // But wait, for 'a', 'a', if I return NEW object each time, they are distinct.
        // So output should be ['a', 'a', 'b'].

        NodeAssert.strictEqual(result.length, 3);
        NodeAssert.deepStrictEqual(result, input);
    });

    NodeTest.it('B-E-00008: Should handle makeKey returning objects with correct reference reuse', () => {
         const keyA = { k: 'a' };
         const keyB = { k: 'b' };
         
         const input = [
             { id: 1, ref: keyA },
             { id: 2, ref: keyB },
             { id: 3, ref: keyA } // Duplicate keyA
         ];
         
         const result = deduplicate(input, i => i.ref);
         
         // Should keep first of keyA and first of keyB
         NodeAssert.deepStrictEqual(result, [input[0], input[1]]);
    });
});

