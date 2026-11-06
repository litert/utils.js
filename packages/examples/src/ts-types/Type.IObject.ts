import type * as UtilTypes from '@litert/utils-ts-types';

// Preserve a metadata value's shape through a generic helper.
function preserveMetadata<T extends UtilTypes.IObject>(metadata: T): T {

    return metadata;
}

const metadata: UtilTypes.IObject = preserveMetadata({ 'source': 'catalog', 'version': 2 });
console.log('Import metadata:', metadata);
