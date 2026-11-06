import type * as UtilTypes from '@litert/utils-ts-types';

class CatalogService {

    public listProducts(): string[] {

        return ['book', 'pen'];
    }
}

// Derive the service instance type from a registered constructor.
type IResolvedService = UtilTypes.IInstanceOf<typeof CatalogService>;
const service: IResolvedService = new CatalogService();
console.log('Catalog:', service.listProducts());
