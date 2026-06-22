import ServiceLoader from '../ServiceLoader.js';
import type { AuthServiceTypes } from '../index.js';

const TOKEN_KEY = 'poc_auth_token';

/**
 * AuthenticationManager — mirrors bi-openapi-client's AuthenticationManager.
 *
 * Owns the session lifecycle: login, register, logout, token storage.
 * All auth calls go through ServiceLoader.authService so the generated
 * types (AuthServiceTypes.User, AuthServiceTypes.AuthResponse) are always
 * in sync with the spec.
 */
const AuthenticationManager = {
  async login(email: string, password: string): Promise<AuthServiceTypes.User> {
    const auth = await ServiceLoader.authService;
    const result = await auth.login({ body: { email, password } });
    if (result.error) throw new Error((result.error as AuthServiceTypes.ErrorResponse).message);
    localStorage.setItem(TOKEN_KEY, result.data!.token);
    return result.data!.user;
  },

  async register(name: string, email: string, password: string): Promise<AuthServiceTypes.User> {
    const auth = await ServiceLoader.authService;
    const result = await auth.register({ body: { name, email, password } });
    if (result.error) throw new Error((result.error as AuthServiceTypes.ErrorResponse).message);
    localStorage.setItem(TOKEN_KEY, result.data!.token);
    return result.data!.user;
  },

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
  },

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },

  isAuthenticated(): boolean {
    return localStorage.getItem(TOKEN_KEY) !== null;
  },
};

export default AuthenticationManager;
