import * as UtilArray from '@litert/utils-array';
import { toChunks } from '@litert/utils-array/functions/ToChunks';
import * as LibUtils from '@litert/utils';

// Send notifications in batches without changing the original recipient list.
const recipients = ['Alice', 'Bob', 'Carol', 'Dan', 'Eve'];
console.log('Batches of two:', UtilArray.toChunks(recipients, 2));
console.log('Batches of three:', toChunks(recipients, 3));
console.log('Single delivery batch:', LibUtils.Array.toChunks(recipients, 5));
