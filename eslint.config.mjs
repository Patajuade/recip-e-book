import nx from '@nx/eslint-plugin';

export default [
  ...nx.configs['flat/base'],
  ...nx.configs['flat/typescript'],
  ...nx.configs['flat/javascript'],
  {
    ignores: ['**/dist', '**/out-tsc'],
  },
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    rules: {
      '@nx/enforce-module-boundaries': [
        'error',
        {
          enforceBuildableLibDependency: true,
          allow: ['^.*/eslint(\\.base)?\\.config\\.[cm]?[jt]s$'],
          // Tag rules from README §4. A project must satisfy every constraint
          // matching one of its tags (type:* AND scope:*).
          depConstraints: [
            {
              sourceTag: 'type:app',
              onlyDependOnLibsWithTags: ['*'],
            },
            {
              sourceTag: 'type:feature',
              onlyDependOnLibsWithTags: [
                'type:feature',
                'type:data-access',
                'type:ui',
                'type:util',
              ],
            },
            {
              sourceTag: 'type:data-access',
              onlyDependOnLibsWithTags: ['type:data-access', 'type:util'],
            },
            {
              sourceTag: 'type:ui',
              onlyDependOnLibsWithTags: ['type:ui', 'type:util'],
            },
            {
              sourceTag: 'type:util',
              onlyDependOnLibsWithTags: ['type:util'],
            },
            {
              sourceTag: 'scope:recipes',
              // A recipe can be added to a shopping list; shopping never imports recipes.
              onlyDependOnLibsWithTags: [
                'scope:recipes',
                'scope:shopping',
                'scope:shared',
              ],
            },
            {
              sourceTag: 'scope:shopping',
              onlyDependOnLibsWithTags: ['scope:shopping', 'scope:shared'],
            },
            {
              sourceTag: 'scope:planner',
              // Plans recipes and fills shopping lists; neither imports the planner.
              onlyDependOnLibsWithTags: [
                'scope:planner',
                'scope:recipes',
                'scope:shopping',
                'scope:shared',
              ],
            },
            {
              sourceTag: 'scope:accounts',
              onlyDependOnLibsWithTags: ['scope:accounts', 'scope:shared'],
            },
            {
              sourceTag: 'scope:shared',
              onlyDependOnLibsWithTags: ['scope:shared'],
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      '**/*.ts',
      '**/*.tsx',
      '**/*.cts',
      '**/*.mts',
      '**/*.js',
      '**/*.jsx',
      '**/*.cjs',
      '**/*.mjs',
    ],
    // Override or add rules here
    rules: {},
  },
];
