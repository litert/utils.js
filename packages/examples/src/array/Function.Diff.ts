/**
 * Exclude unsubscribed contacts before exporting a unique mailing list.
 */
import * as UtilArray from '@litert/utils-array';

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

const remainingContacts = UtilArray.diff(contacts, unsubscribed, contact => contact.id);

// This is a minus b: unsubscribe-only contacts are never added to the result.
console.log('Remaining contacts:', remainingContacts);

const withoutExclusions = UtilArray.diff(contacts, [], contact => contact.id);
console.log('An empty exclusion list still removes duplicates:', withoutExclusions);
