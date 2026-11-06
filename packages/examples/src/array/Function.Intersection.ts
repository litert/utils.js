/**
 * Keep shared newsletter contacts using the first list's contact details.
 */
import * as UtilArray from '@litert/utils-array';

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

const sharedContacts = UtilArray.intersection(contacts, newsletter, contact => contact.id);

// Order and contact details come from the first list; duplicate IDs appear once.
console.log('Shared contacts:', sharedContacts);

console.log('No subscribers:', UtilArray.intersection(contacts, [], contact => contact.id));
