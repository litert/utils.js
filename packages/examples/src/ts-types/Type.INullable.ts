import type * as UtilTypes from '@litert/utils-ts-types';
import type * as LibUtils from '@litert/utils';

interface IAccount {
    id: number;
    name: string;
}

// A lookup uses null to represent an account that is absent.
function findAccount(id: number): UtilTypes.INullable<IAccount> {

    return id === 1 ? { 'id': 1, 'name': 'Alice' } : null;
}

const selected: LibUtils.INullable<IAccount> = findAccount(1);
console.log('Selected account:', selected?.name ?? 'Guest');
console.log('Missing account:', findAccount(2)?.name ?? 'Guest');
