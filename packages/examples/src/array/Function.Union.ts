/**
 * Merge contact imports while keeping the first record for each contact ID.
 */
import * as UtilArray from '@litert/utils-array';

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

const mergedContacts = UtilArray.union(contacts, imported, contact => contact.id);

// Existing records take priority; new IDs follow in import order.
console.log('Merged contacts:', mergedContacts);

console.log('Unique mailing labels:', UtilArray.union(['home', 'home'], ['work', 'home']));
