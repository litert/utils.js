/**
 * Keep the first account for each ID when merging imported contact lists.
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

// Primitive values can be deduplicated directly.
console.log('Unique mailing labels:', UtilArray.deduplicate(['home', 'work', 'home']));

// For objects, select the business key that identifies a contact.
console.log('Contacts:', UtilArray.deduplicate(contacts, contact => contact.id));
