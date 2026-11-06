import type * as UtilTypes from '@litert/utils-ts-types';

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
const production: UtilTypes.IDeepPartial<IServerConfig> = { 'logging': { 'level': 'warn' } };
console.log('Development patch:', development);
console.log('Production patch:', production);
