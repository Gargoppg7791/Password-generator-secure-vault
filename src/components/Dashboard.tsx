import { useState, useEffect } from 'react';
import { Plus, Search, Lock, LogOut, Moon, Sun } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useVault } from '../contexts/VaultContext';
import { useTheme } from '../contexts/ThemeContext';
import { VaultItemCard } from './VaultItemCard';
import { VaultItemForm } from './VaultItemForm';
import { VaultItemData } from '../lib/crypto';

export function Dashboard() {
  const { user, logout } = useAuth();
  const { items, addItem, updateItem, deleteItem, getDecryptedItem } = useVault();
  const { isDark, toggleTheme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [decryptedItems, setDecryptedItems] = useState<Map<string, VaultItemData>>(new Map());
  const [isDecrypting, setIsDecrypting] = useState(true);

  useEffect(() => {
    decryptAllItems();
  }, [items]);

  const decryptAllItems = async () => {
    setIsDecrypting(true);
    const newDecryptedItems = new Map<string, VaultItemData>();

    for (const item of items) {
      const decrypted = await getDecryptedItem(item.id);
      if (decrypted) {
        newDecryptedItems.set(item.id, decrypted);
      }
    }

    setDecryptedItems(newDecryptedItems);
    setIsDecrypting(false);
  };

  const filteredItems = items.filter((item) => {
    const decrypted = decryptedItems.get(item.id);
    if (!decrypted) return false;

    const query = searchQuery.toLowerCase();
    return (
      decrypted.title.toLowerCase().includes(query) ||
      decrypted.username.toLowerCase().includes(query) ||
      decrypted.url.toLowerCase().includes(query)
    );
  });

  const handleAddItem = async (data: VaultItemData) => {
    await addItem(data);
    setShowForm(false);
  };

  const handleUpdateItem = async (data: VaultItemData) => {
    if (editingItemId) {
      await updateItem(editingItemId, data);
      setEditingItemId(null);
    }
  };

  const handleEdit = (id: string) => {
    setEditingItemId(id);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
      deleteItem(id);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 bg-blue-600 rounded-xl">
                <Lock className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  Secure Vault
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">{user?.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={toggleTheme}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                title={isDark ? 'Light mode' : 'Dark mode'}
              >
                {isDark ? (
                  <Sun className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                ) : (
                  <Moon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                )}
              </button>
              <button
                onClick={logout}
                className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search vault items..."
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-slate-900 dark:text-white shadow-sm"
            />
          </div>

          <button
            onClick={() => setShowForm(true)}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5" />
            <span>Add Item</span>
          </button>
        </div>

        {isDecrypting ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-slate-600 dark:text-slate-400">Decrypting vault...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-12">
            <Lock className="w-16 h-16 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
              {searchQuery ? 'No items found' : 'Your vault is empty'}
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              {searchQuery
                ? 'Try adjusting your search query'
                : 'Add your first password to get started'}
            </p>
            {!searchQuery && (
              <button
                onClick={() => setShowForm(true)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors"
              >
                <Plus className="w-5 h-5" />
                Add Your First Item
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.map((item) => {
              const decrypted = decryptedItems.get(item.id);
              return decrypted ? (
                <VaultItemCard
                  key={item.id}
                  id={item.id}
                  data={decrypted}
                  onEdit={() => handleEdit(item.id)}
                  onDelete={() => handleDelete(item.id)}
                />
              ) : null;
            })}
          </div>
        )}
      </main>

      {showForm && (
        <VaultItemForm onSubmit={handleAddItem} onCancel={() => setShowForm(false)} />
      )}

      {editingItemId && (
        <VaultItemForm
          initialData={decryptedItems.get(editingItemId)}
          onSubmit={handleUpdateItem}
          onCancel={() => setEditingItemId(null)}
        />
      )}
    </div>
  );
}
