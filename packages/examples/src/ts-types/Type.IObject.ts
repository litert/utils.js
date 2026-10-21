import type * as UtilTypes from '@litert/utils-ts-types';
import type * as LibUtils from '@litert/utils';

// Preserve a metadata value's shape through a generic helper.
function preserveMetadata<T extends UtilTypes.IObject>(metadata: T): T {

    return metadata;
}

const metadata: LibUtils.IObject = preserveMetadata({ 'source': 'catalog', 'version': 2 });
console.log('Import metadata:', metadata);
