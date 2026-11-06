import type * as UtilTypes from '@litert/utils-ts-types';

interface IApplicationConfig {
    server: {
        host: string;
        port: number;
    };
    features: string[];
}

// Share a configuration snapshot without permitting nested property writes.
const snapshot: UtilTypes.IDeepReadonly<IApplicationConfig> = {
    'server': { 'host': 'localhost', 'port': 8080 },
    'features': ['catalog', 'checkout'],
};

function describeConfig(config: UtilTypes.IDeepReadonly<IApplicationConfig>): void {

    console.log('Server:', `${config.server.host}:${config.server.port}`);
    console.log('Features:', config.features.join(', '));
}

describeConfig(snapshot);
