import { createContext, useContext, useState, type ReactNode } from 'react';
import { CLIENTS, TRANSACTIONS, type Client, type Transaction } from './data';

const SAVE_DELAY_MS = 800;

interface Store {
  clients: Client[];
  transactions: Transaction[];
  updateClient: (id: string, changes: Partial<Client>) => Promise<void>;
}

const StoreContext = createContext<Store | undefined>(undefined);

// One shared copy of the data for every page. It lives in memory only,
// so a page reload starts again from the seed data, like the reference.
export function StoreProvider({ children }: { children: ReactNode }) {
  const [clients, setClients] = useState(CLIENTS);
  const [transactions] = useState(TRANSACTIONS);

  // Pretends to be a slow server: the change lands after a short wait.
  const updateClient = (id: string, changes: Partial<Client>) =>
    new Promise<void>((resolve) => {
      setTimeout(() => {
        setClients((current) => current.map((client) => (client.id === id ? { ...client, ...changes } : client)));
        resolve();
      }, SAVE_DELAY_MS);
    });

  return <StoreContext.Provider value={{ clients, transactions, updateClient }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}
