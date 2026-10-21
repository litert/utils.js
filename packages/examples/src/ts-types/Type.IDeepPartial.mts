import type * as UtilTypes from '@litert/utils-ts-types';
import type * as LibUtils from '@litert/utils';

interface IServerConfig {
    http: {
        host: string;
        port: number;
    };
    logging: {
        level: string;
    };
}

// Nested patches can omit sibling fields required by the complete configuration.
const development: UtilTypes.IDeepPartial<IServerConfig> = { 'http': { 'host': 'localhost' } };
const production: LibUtils.IDeepPartial<IServerConfig> = { 'logging': { 'level': 'warn' } };
console.log('Development patch:', development);
console.log('Production patch:', production);
