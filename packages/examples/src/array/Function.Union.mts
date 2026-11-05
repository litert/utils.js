/**
 * Merge contact imports while keeping the first record for each contact ID.
 */
import * as NodeAssert from 'node:assert/strict';
import * as UtilArray from '@litert/utils-array';
import { union } from '@litert/utils-array/functions/Union';
import * as LibUtils from '@litert/utils';

interface IContact {
    id: number;
    name: string;
}

const contacts: IContact[] = [
    { 'id': 1, 'name': 'Alice' },
    { 'id': 2, 'name': 'Bob' },
    { 'id': 1, 'name': 'Alice (duplicate)' },
];
const imported: IContact[] = [
    { 'id': 2, 'name': 'Bob (imported)' },
    { 'id': 3, 'name': 'Cara' },
    { 'id': 3, 'name': 'Cara (duplicate)' },
];
const expected = [contacts[0], contacts[1], imported[1]];

const fromRoot = UtilArray.union(contacts, imported, contact => contact.id);
const fromSubpath = union(contacts, imported, contact => contact.id);
const fromBundle = LibUtils.Array.union(contacts, imported, contact => contact.id);
NodeAssert.deepStrictEqual(fromRoot, expected);
NodeAssert.deepStrictEqual(fromSubpath, expected);
NodeAssert.deepStrictEqual(fromBundle, expected);
NodeAssert.strictEqual(fromRoot[2], imported[1]);

// Existing records take priority; new IDs follow in import order.
console.log('Merged contacts from package root:', fromRoot);
console.log('Merged contacts from subpath:', fromSubpath);
console.log('Merged contacts from bundle:', fromBundle);
console.log('Unique mailing labels:', union(['home', 'home'], ['work', 'home']));
