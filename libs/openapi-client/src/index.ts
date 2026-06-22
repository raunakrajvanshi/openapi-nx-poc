// Public API of @org/openapi-client
// Mirrors the pattern from @brightinsight/openapi-client

// Core infrastructure — configure, authenticate, and access services
export { default as ServiceLoader } from './ServiceLoader.js';
export { default as AuthenticationManager } from './managers/AuthenticationManager.js';
export { EnvironmentManager } from './helpers/EnvironmentManager.js';

// Re-export all generated types as namespaced type-only exports.
// Consumers use: import type { AuthServiceTypes, ItemsServiceTypes } from '@org/openapi-client'
// This mirrors: export type * as AccessControlServiceTypes from '@brightinsight/platform-access-control-service'
export type * as AuthServiceTypes from '@org/auth-service-client';
export type * as ItemsServiceTypes from '@org/items-service-client';
export type * as NotesServiceTypes from '@org/notes-service-client';
