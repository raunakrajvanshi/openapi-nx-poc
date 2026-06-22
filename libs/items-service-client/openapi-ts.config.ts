import { defineConfig } from '@hey-api/openapi-ts';

export default defineConfig({
  client: '@hey-api/client-fetch',
  input: '../../apps/items-service/openapi.yaml',
  output: {
    path: 'src/generated',
    format: 'prettier',
  },
});
