import React, { createContext, useContext, useEffect, useState } from 'react';
import { encryptData, decryptData, VaultItemData, EncryptedVaultItem } from '../lib/crypto';
import { useAuth } from './AuthContext';

interface VaultContextType {
  items: EncryptedVaultItem[];
  addItem: (data: VaultItemData) => Promise<void>;
  updateItem: (id: string, data: VaultItemData) => Promise<void>;
  deleteItem: (id: string) => void;
  getDecryptedItem: (id: string) => Promise<VaultItemData | null>;
  isLoading: boolean;
}

const VaultContext = createContext<VaultContextType | undefined>(undefined);

export function VaultProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<EncryptedVaultItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadItems();
    } else {
      setItems([]);
      setIsLoading(false);
    }
  }, [user]);

  const loadItems = () => {
    if (!user) return;

    const storageKey = `vault_${user.email}`;
    const stored = localStorage.getItem(storageKey);

    if (stored) {
      setItems(JSON.parse(stored));
    }
    setIsLoading(false);
  };

  const saveItems = (newItems: EncryptedVaultItem[]) => {
    if (!user) return;

    const storageKey = `vault_${user.email}`;
    localStorage.setItem(storageKey, JSON.stringify(newItems));
    setItems(newItems);
  };

  const addItem = async (data: VaultItemData) => {
    if (!user) throw new Error('Not authenticated');

    const { encryptedData, iv } = await encryptData(data, user.masterPassword);

    const newItem: EncryptedVaultItem = {
      id: crypto.randomUUID(),
      encryptedData,
      iv,
      searchText: data.title.toLowerCase(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    saveItems([...items, newItem]);
  };

  const updateItem = async (id: string, data: VaultItemData) => {
    if (!user) throw new Error('Not authenticated');

    const { encryptedData, iv } = await encryptData(data, user.masterPassword);

    const updatedItems = items.map(item =>
      item.id === id
        ? {
            ...item,
            encryptedData,
            iv,
            searchText: data.title.toLowerCase(),
            updatedAt: new Date().toISOString()
          }
        : item
    );

    saveItems(updatedItems);
  };

  const deleteItem = (id: string) => {
    saveItems(items.filter(item => item.id !== id));
  };

  const getDecryptedItem = async (id: string): Promise<VaultItemData | null> => {
    if (!user) return null;

    const item = items.find(i => i.id === id);
    if (!item) return null;

    try {
      return await decryptData(item.encryptedData, item.iv, user.masterPassword);
    } catch (error) {
      console.error('Decryption failed:', error);
      return null;
    }
  };

  return (
    <VaultContext.Provider
      value={{ items, addItem, updateItem, deleteItem, getDecryptedItem, isLoading }}
    >
      {children}
    </VaultContext.Provider>
  );
}

export function useVault() {
  const context = useContext(VaultContext);
  if (context === undefined) {
    throw new Error('useVault must be used within a VaultProvider');
  }
  return context;
}
