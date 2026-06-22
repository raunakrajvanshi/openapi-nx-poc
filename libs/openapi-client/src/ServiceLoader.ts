/**
 * ServiceLoader — aggregator that lazily loads each service's generated API module.
 *
 * Pattern mirrors @brightinsight/openapi-client's ServiceLoader:
 *   const items = await ServiceLoader.itemsService;
 *   const result = await items.listItems();
 *
 * Each getter returns a Promise<module> via dynamic import so the service bundle
 * is only loaded when first accessed, keeping the initial bundle lean.
 */
class ServiceLoader {
  /**
   * Auth Service — register, login
   * Generated from: apps/auth-service/openapi.yaml
   */
  get authService() {
    return import('@org/auth-service-client');
  }

  /**
   * Items Service — CRUD for items (requires Bearer token)
   * Generated from: apps/items-service/openapi.yaml
   */
  get itemsService() {
    return import('@org/items-service-client');
  }

  /**
   * Notes Service — CRUD for notes (requires Bearer token)
   * Generated from: apps/notes-service/openapi.yaml
   */
  get notesService() {
    return import('@org/notes-service-client');
  }
}

export default new ServiceLoader();
