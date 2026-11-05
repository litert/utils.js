/** Keep the first account for each ID when merging imported contact lists. */
import * as UtilArray from '@litert/utils-array';
import { deduplicate, type IDeduplicateFn } from '@litert/utils-array/functions/Deduplicate';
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

// The overloaded function type also supports primitive values without a key maker.
const unique: typeof UtilArray.deduplicate = UtilArray.deduplicate;
console.log('Unique mailing labels:', unique(['home', 'work', 'home']));
console.log('Contacts from subpath:', deduplicate(contacts, contact => contact.id));
console.log('Contacts from bundle:', LibUtils.Array.deduplicate(contacts, contact => contact.id));

// Existing annotations remain valid; prefer typeof deduplicate in new code.
// eslint-disable-next-line @typescript-eslint/no-deprecated -- Demonstrate the retained compatibility alias.
const legacyUnique: IDeduplicateFn = deduplicate;
console.log('Legacy callable (prefer typeof deduplicate):', legacyUnique(contacts, contact => contact.id));
