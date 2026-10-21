import type * as UtilTypes from '@litert/utils-ts-types';
import type * as LibUtils from '@litert/utils';

class CatalogService {

    public listProducts(): string[] {

        return ['book', 'pen'];
    }
}

// Derive the service instance type from a registered constructor.
type IResolvedService = UtilTypes.IInstanceOf<typeof CatalogService>;
const service: IResolvedService = new CatalogService();
const bundled: LibUtils.IInstanceOf<typeof CatalogService> = service;
console.log('Catalog:', bundled.listProducts());
