import type { IConfiguration } from 'dependency-cruiser'

import base from '@jubstaa/config/dependency-cruiser'

const config: IConfiguration = {
    ...base,
    options: {
        ...base.options,
        builtInModules: {
            add: ['cloudflare:test', 'cloudflare:workers'],
        },
    },
}

export default config
