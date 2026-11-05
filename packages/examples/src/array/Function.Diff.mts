/**
 * Exclude unsubscribed contacts before exporting a unique mailing list.
 */
import * as NodeAssert from 'node:assert/strict';
import * as UtilArray from '@litert/utils-array';
import { diff } from '@litert/utils-array/functions/Diff';
import * as LibUtils from '@litert/utils';

interface IContact {
    id: number;
    name: string;
}

const contacts: IContact[] = [
    { 'id': 1, 'name': 'Alice' },
    { 'id': 1, 'name': 'Alice (duplicate)' },
    { 'id': 2, 'name': 'Bob' },
    { 'id': 3, 'name': 'Cara' },
];
const unsubscribed: IContact[] = [
    { 'id': 2, 'name': 'Bob (unsubscribe record)' },
    { 'id': 4, 'name': 'Dana' },
];
const expected = [contacts[0], contacts[3]];

const fromRoot = UtilArray.diff(contacts, unsubscribed, contact => contact.id);
const fromSubpath = diff(contacts, unsubscribed, contact => contact.id);
const fromBundle = LibUtils.Array.diff(contacts, unsubscribed, contact => contact.id);
NodeAssert.deepStrictEqual(fromRoot, expected);
NodeAssert.deepStrictEqual(fromSubpath, expected);
NodeAssert.deepStrictEqual(fromBundle, expected);
NodeAssert.strictEqual(fromRoot[0], contacts[0]);

// This is a minus b: unsubscribe-only contacts are never added to the result.
console.log('Remaining contacts from package root:', fromRoot);
console.log('Remaining contacts from subpath:', fromSubpath);
console.log('Remaining contacts from bundle:', fromBundle);
const withoutExclusions = diff(contacts, [], contact => contact.id);
NodeAssert.deepStrictEqual(withoutExclusions, [contacts[0], contacts[2], contacts[3]]);
console.log('An empty exclusion list still removes duplicates:', withoutExclusions);
