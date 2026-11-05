/**
 * Keep shared newsletter contacts using the first list's contact details.
 */
import * as NodeAssert from 'node:assert/strict';
import * as UtilArray from '@litert/utils-array';
import { intersection } from '@litert/utils-array/functions/Intersection';
import * as LibUtils from '@litert/utils';

interface IContact {
    id: number;
    name: string;
}

const contacts: IContact[] = [
    { 'id': 2, 'name': 'Bob' },
    { 'id': 1, 'name': 'Alice' },
    { 'id': 2, 'name': 'Bob (duplicate)' },
    { 'id': 3, 'name': 'Cara' },
];
const newsletter: IContact[] = [
    { 'id': 1, 'name': 'Alice (newsletter)' },
    { 'id': 2, 'name': 'Bob (newsletter)' },
    { 'id': 4, 'name': 'Dana' },
];
const expected = [contacts[0], contacts[1]];

const fromRoot = UtilArray.intersection(contacts, newsletter, contact => contact.id);
const fromSubpath = intersection(contacts, newsletter, contact => contact.id);
const fromBundle = LibUtils.Array.intersection(contacts, newsletter, contact => contact.id);
NodeAssert.deepStrictEqual(fromRoot, expected);
NodeAssert.deepStrictEqual(fromSubpath, expected);
NodeAssert.deepStrictEqual(fromBundle, expected);
NodeAssert.strictEqual(fromRoot[0], contacts[0]);

// Order and contact details come from the first list; duplicate IDs appear once.
console.log('Shared contacts from package root:', fromRoot);
console.log('Shared contacts from subpath:', fromSubpath);
console.log('Shared contacts from bundle:', fromBundle);
console.log('No subscribers:', intersection(contacts, [], contact => contact.id));
