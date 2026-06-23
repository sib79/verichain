'use strict';

module.exports = {
    env: {
        node: true,
        es2021: true,
        mocha: true,
    },
    parserOptions: {
        ecmaVersion: 2021,
        sourceType: 'script',
    },
    extends: 'eslint:recommended',
    rules: {
        indent: ['error', 4],
        quotes: ['error', 'single'],
        semi: ['error', 'always'],
        'no-unused-vars': ['error', { args: 'none' }],
    },
};
