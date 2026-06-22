import React, { useEffect, useState } from 'react';
import { fetchItems, addItem, editItem, removeItem } from '../services/itemService';
import type { ItemsServiceTypes } from '@org/openapi-client';

interface Props {
  onLogout: () => void;
  userName: string;
}

export default function ItemList({ onLogout, userName }: Props) {
  const [items, setItems] = useState<ItemsServiceTypes.Item[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      setItems(await fetchItems());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load items');
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    try {
      const item = await addItem(title, description);
      setItems((prev) => [...prev, item]);
      setTitle('');
      setDescription('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create item');
    }
  }

  async function handleToggle(item: ItemsServiceTypes.Item) {
    try {
      const updated = await editItem(item.id, item.title, item.description, !item.completed);
      setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update item');
    }
  }

  async function handleSaveEdit(id: string) {
    try {
      const updated = await editItem(id, editTitle, editDescription, false);
      setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update item');
    }
  }

  async function handleDelete(id: string) {
    try {
      await removeItem(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete item');
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>Hello, {userName}</h2>
        <button style={styles.logoutBtn} onClick={onLogout}>Logout</button>
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <form onSubmit={handleCreate} style={styles.createForm}>
        <input
          style={styles.input}
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          style={styles.input}
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button style={styles.btn} type="submit">Add Item</button>
      </form>

      <ul style={styles.list}>
        {items.map((item) => (
          <li key={item.id} style={styles.item}>
            {editingId === item.id ? (
              <div style={styles.editRow}>
                <input
                  style={styles.input}
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
                <input
                  style={styles.input}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                />
                <button style={styles.btn} onClick={() => handleSaveEdit(item.id)}>Save</button>
                <button style={styles.cancelBtn} onClick={() => setEditingId(null)}>Cancel</button>
              </div>
            ) : (
              <div style={styles.itemRow}>
                <input
                  type="checkbox"
                  checked={item.completed}
                  onChange={() => handleToggle(item)}
                />
                <div style={{ flex: 1 }}>
                  <strong style={{ textDecoration: item.completed ? 'line-through' : 'none' }}>
                    {item.title}
                  </strong>
                  {item.description && (
                    <p style={{ margin: '2px 0', color: '#666', fontSize: 13 }}>{item.description}</p>
                  )}
                </div>
                <button
                  style={styles.editBtn}
                  onClick={() => { setEditingId(item.id); setEditTitle(item.title); setEditDescription(item.description); }}
                >
                  Edit
                </button>
                <button style={styles.deleteBtn} onClick={() => handleDelete(item.id)}>Delete</button>
              </div>
            )}
          </li>
        ))}
        {items.length === 0 && <li style={{ color: '#999', padding: '12px 0' }}>No items yet. Add one above.</li>}
      </ul>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { maxWidth: 600, margin: '40px auto', padding: '0 16px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  createForm: { display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' },
  input: { padding: '8px 12px', fontSize: 14, border: '1px solid #ccc', borderRadius: 4, flex: 1, minWidth: 120 },
  btn: { padding: '8px 14px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 14 },
  logoutBtn: { padding: '6px 12px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' },
  cancelBtn: { padding: '8px 14px', background: '#6b7280', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' },
  editBtn: { padding: '4px 10px', background: '#f59e0b', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 },
  deleteBtn: { padding: '4px 10px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 },
  list: { listStyle: 'none', padding: 0, margin: 0 },
  item: { borderBottom: '1px solid #e5e7eb', padding: '12px 0' },
  itemRow: { display: 'flex', alignItems: 'center', gap: 10 },
  editRow: { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' },
};
