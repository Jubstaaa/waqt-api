module.exports = {
    extends: '@jubstaa/config/dependency-cruiser',
    options: {
        builtInModules: {
            add: ['cloudflare:test', 'cloudflare:workers'],
        },
    },
}
