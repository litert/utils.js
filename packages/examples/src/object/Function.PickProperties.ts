/**
 * Build a public product summary from an internal catalog record.
 */

import * as UtilObject from '@litert/utils-object';

const product = {
    'id': 'TEA-01',
    'title': 'Green tea',
    'price': 12,
    'supplierCode': 'SUPPLIER-7',
};

console.log('Result:', UtilObject.pickProperties(product, ['id', 'title', 'price']));
