module.exports = {
    apps: [
        {
            name: 'weighing-scale-backend',
            script: 'dist/index.js',
            cwd: './backend',
            env_production: {
                NODE_ENV: 'production',
                DB_TYPE: 'postgres',
                DB_HOST: '127.0.0.1',
                DB_PORT: '5433',
                DB_USER: 'postgres',
                DB_PASSWORD: 'clasic5',
                DB_NAME: 'weighing_scale',
            },
        },
        {
            name: 'weighing-scale-frontend',
            script: 'dist-server/index.js',
            cwd: './frontend',
            env_production: {
                NODE_ENV: 'production',
                PORT: 5173
            },
        },
    ],
};
