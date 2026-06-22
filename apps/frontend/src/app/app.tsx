import { useState } from 'react';
import AuthForm from '../components/AuthForm';
import ItemList from '../components/ItemList';
import NoteList from '../components/NoteList';
import { logoutUser } from '../services/authService';
import { AuthenticationManager } from '@org/openapi-client';
import type { AuthServiceTypes } from '@org/openapi-client';

type Tab = 'items' | 'notes';

export function App() {
  const [user, setUser] = useState<AuthServiceTypes.User | null>(null);
  const [tab, setTab] = useState<Tab>('items');

  function handleLogout() {
    logoutUser();
    setUser(null);
  }

  if (!user && !AuthenticationManager.isAuthenticated()) {
    return <AuthForm onAuth={setUser} />;
  }

  const userName = user?.name ?? 'User';

  return (
    <div>
      {/* Tab bar */}
      <div style={tabBarStyles.bar}>
        <button
          style={{ ...tabBarStyles.tab, ...(tab === 'items' ? tabBarStyles.active : {}) }}
          onClick={() => setTab('items')}
        >
          Items
        </button>
        <button
          style={{ ...tabBarStyles.tab, ...(tab === 'notes' ? tabBarStyles.active : {}) }}
          onClick={() => setTab('notes')}
        >
          Notes
        </button>
      </div>

      {tab === 'items' && <ItemList onLogout={handleLogout} userName={userName} />}
      {tab === 'notes' && <NoteList onLogout={handleLogout} userName={userName} />}
    </div>
  );
}

export default App;

const tabBarStyles: Record<string, React.CSSProperties> = {
  bar:    { display: 'flex', gap: 4, padding: '12px 16px 0', borderBottom: '1px solid #e2e8f0', background: '#fff' },
  tab:    { padding: '8px 20px', fontSize: 14, fontWeight: 500, border: 'none', background: 'none', cursor: 'pointer', color: '#64748b', borderBottom: '2px solid transparent', marginBottom: -1 },
  active: { color: '#2563eb', borderBottom: '2px solid #2563eb', fontWeight: 600 },
};
