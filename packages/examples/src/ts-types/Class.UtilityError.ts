/** Attach structured context and an upstream cause to an application error. */
import * as UtilTypes from '@litert/utils-ts-types';
import * as LibUtils from '@litert/utils';

interface IMissingProductContext {
    sku: string;
}

const E_PRODUCT_NOT_FOUND = class extends UtilTypes.UtilityError<IMissingProductContext> {

    public constructor(context: IMissingProductContext, origin: unknown = null) {

        super('product_not_found', 'The requested product was not found.', context, origin);
    }
};

const origin = new Error('Catalog lookup returned no product');
const failure = new E_PRODUCT_NOT_FOUND({ 'sku': 'book' }, origin);

// Handle a subpackage error through the bundle's public base class.
if (failure instanceof LibUtils.UtilityError) {

    console.log('Error name:', failure.name);
    console.log('Error message:', failure.message);
    console.log('Requested SKU:', failure.context.sku);
    console.log('Original failure:', failure.origin);
}
