import { client as authClient } from '@org/auth-service-client';
import { client as itemsClient } from '@org/items-service-client';
import { client as notesClient } from '@org/notes-service-client';

const TOKEN_KEY = 'poc_auth_token';

export interface EnvironmentConfig {
  /**
   * Base URL for the Auth Service (default: http://localhost:3001).
   * In production this is the auth microservice host or API gateway path.
   */
  authServiceUrl: string;

  /**
   * Base URL for the Items Service (default: http://localhost:3002).
   * In production this is the items microservice host or API gateway path.
   */
  itemsServiceUrl: string;

  /**
   * Base URL for the Notes Service (default: http://localhost:3003).
   * In production this is the notes microservice host or API gateway path.
   */
  notesServiceUrl: string;
}

/**
 * EnvironmentManager — mirrors bi-openapi-client's EnvironmentManager.
 *
 * Call once at app bootstrap. Configures each service's generated HTTP client
 * with the correct base URL and installs the Bearer-token interceptor.
 *
 * Microservices mode (each service on its own port — matches this POC):
 *   EnvironmentManager.configure({
 *     authServiceUrl:  'http://localhost:3001',
 *     itemsServiceUrl: 'http://localhost:3002',
 *   });
 *
 * API-gateway mode (single entry point, e.g. via nginx or backend gateway):
 *   EnvironmentManager.configure({
 *     authServiceUrl:  'http://localhost:3000',
 *     itemsServiceUrl: 'http://localhost:3000',
 *   });
 */
export const EnvironmentManager = {
  configure({ authServiceUrl, itemsServiceUrl, notesServiceUrl }: EnvironmentConfig): void {
    const addBearer = (request: Request): Request => {
      const token = localStorage.getItem(TOKEN_KEY);
      if (token) {
        request.headers.set('Authorization', `Bearer ${token}`);
      }
      return request;
    };

    authClient.setConfig({ baseUrl: authServiceUrl });
    authClient.interceptors.request.use(addBearer);

    itemsClient.setConfig({ baseUrl: itemsServiceUrl });
    itemsClient.interceptors.request.use(addBearer);

    notesClient.setConfig({ baseUrl: notesServiceUrl });
    notesClient.interceptors.request.use(addBearer);
  },
};
