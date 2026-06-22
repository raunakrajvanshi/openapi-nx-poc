import { defineConfig } from '@hey-api/openapi-ts';

export default defineConfig({
  client: '@hey-api/client-fetch',
  input: '../../apps/auth-service/openapi.yaml',
  output: {
    path: 'src/generated',
    format: 'prettier',
  },
});
