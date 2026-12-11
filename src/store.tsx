import { createContext, useContext, useState, type ReactNode } from 'react';
import { CLIENTS, TRANSACTIONS, type Client, type Transaction } from './data';

interface Store {
  clients: Client[];
  transactions: Transaction[];
}

const StoreContext = createContext<Store | undefined>(undefined);

// One shared copy of the data for every page. It lives in memory only,
// so a page reload starts again from the seed data, like the reference.
export function StoreProvider({ children }: { children: ReactNode }) {
  const [clients] = useState(CLIENTS);
  const [transactions] = useState(TRANSACTIONS);

  return <StoreContext.Provider value={{ clients, transactions }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}
