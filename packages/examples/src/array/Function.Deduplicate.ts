/** Keep the first account for each ID when merging imported contact lists. */
import * as UtilArray from '@litert/utils-array';
import { deduplicate } from '@litert/utils-array/functions/Deduplicate';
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

// The exported callable interface also supports primitive values without a key maker.
const unique: UtilArray.IDeduplicateFn = UtilArray.deduplicate;
console.log('Unique mailing labels:', unique(['home', 'work', 'home']));
console.log('Contacts from subpath:', deduplicate(contacts, contact => contact.id));
console.log('Contacts from bundle:', LibUtils.Array.deduplicate(contacts, contact => contact.id));
