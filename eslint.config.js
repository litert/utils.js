// eslint.config.js
const LitertEslintRules = require('@litert/eslint-plugin-rules');

module.exports = [
    ...LitertEslintRules.configs.typescript,
    {
        files: [
            'packages/partials/*/src/**/*.ts',
            'packages/bundle/src/**/*.ts',
        ],
        languageOptions: {
            parserOptions: {
                project: 'tsconfig.base.json',
                tsconfigRootDir: __dirname,
            },
        }
    },
    {
        files: ['packages/type-specs/*/src/**/*.ts'],
        languageOptions: {
            parserOptions: {
                project: ['packages/type-specs/*/tsconfig.json'],
                tsconfigRootDir: __dirname,
            },
        },
        // These files are compiler inputs, never executed. TypeScript checks
        // unused declarations; calls intentionally inspect promises and void.
        rules: {
            '@typescript-eslint/no-unused-vars': 'off',
            '@typescript-eslint/no-floating-promises': 'off',
            '@typescript-eslint/no-confusing-void-expression': 'off',
            '@typescript-eslint/no-invalid-void-type': 'off',
            '@typescript-eslint/no-empty-function': 'off',
            '@typescript-eslint/require-await': 'off',
            '@typescript-eslint/no-deprecated': 'off',
        },
    },
];
