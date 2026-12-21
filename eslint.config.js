import tseslint from 'typescript-eslint';
export default tseslint.config({ ignores: ['public'] }, ...tseslint.configs.recommended, {
  rules: { '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }] },
});
