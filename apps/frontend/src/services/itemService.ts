import { ServiceLoader } from '@org/openapi-client';
import type { ItemsServiceTypes } from '@org/openapi-client';

/**
 * Fetch all items for the current user.
 * Return type ItemsServiceTypes.Item[] is auto-generated from apps/items-service/openapi.yaml.
 * The AI knows exactly what fields are available — no guessing, no manual interfaces.
 */
export async function fetchItems(): Promise<ItemsServiceTypes.Item[]> {
  const items = await ServiceLoader.itemsService
  const result = await items.listItems()
  if (result.error) throw new Error((result.error as ItemsServiceTypes.ErrorResponse).message);
  return result.data!;
}

/**
 * Create a new item.
 * Payload shape comes from ItemsServiceTypes.CreateItemRequest — spec-enforced.
 */
export async function addItem(title: string, description: string): Promise<ItemsServiceTypes.Item> {
  const items = await ServiceLoader.itemsService;
  const result = await items.createItem({body:{title, description}});
  if (result.error) throw new Error((result.error as ItemsServiceTypes.ErrorResponse).message);
  return result.data!;
}

/**
 * Update an existing item.
 * UpdateItemRequest allows partial updates — title, description, completed are all optional.
 * Defined in the spec and enforced by TypeScript automatically.
 */
export async function editItem(
  id: string,
  title: string,
  description: string,
  completed: boolean,
): Promise<ItemsServiceTypes.Item> {
  const items = await ServiceLoader.itemsService;
  const result = await items.updateItem({ path: { id }, body: { title, description, completed } });
  if (result.error) throw new Error((result.error as ItemsServiceTypes.ErrorResponse).message);
  return result.data!;
}

/**
 * Delete an item by ID.
 */
export async function removeItem(id: string): Promise<void> {
  const items = await ServiceLoader.itemsService;
  const result = await items.deleteItem({ path: { id } });
  if (result.error) throw new Error((result.error as ItemsServiceTypes.ErrorResponse).message);
}
