import * as UtilArray from '@litert/utils-array';

// Send notifications in batches without changing the original recipient list.
const recipients = ['Alice', 'Bob', 'Carol', 'Dan', 'Eve'];
console.log('Batches of two:', UtilArray.toChunks(recipients, 2));
console.log('Batches of three:', UtilArray.toChunks(recipients, 3));
console.log('Single delivery batch:', UtilArray.toChunks(recipients, 5));
