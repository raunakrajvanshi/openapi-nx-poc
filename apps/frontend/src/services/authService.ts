import { AuthenticationManager } from '@org/openapi-client';
import type { AuthServiceTypes } from '@org/openapi-client';

/**
 * Login an existing user.
 * Types come from apps/auth-service/openapi.yaml via @org/auth-service-client.
 * No hand-written interfaces — the spec is the source of truth.
 */
export async function loginUser(email: string, password: string): Promise<AuthServiceTypes.User> {
  return AuthenticationManager.login(email, password);
}

/**
 * Register a new user.
 * AuthServiceTypes.User is auto-generated from the RegisterRequest / AuthResponse spec.
 */
export async function registerUser(
  name: string,
  email: string,
  password: string,
): Promise<AuthServiceTypes.User> {
  return AuthenticationManager.register(name, email, password);
}

export function logoutUser(): void {
  AuthenticationManager.logout();
}
