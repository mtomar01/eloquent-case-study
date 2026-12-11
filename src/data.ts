export type Segment = 'Enterprise' | 'SME' | 'Startup' | 'Individual';

export interface Client {
  id: string;
  name: string;
  email: string;
  segment: Segment;
  joinDate: string;
  status: 'active' | 'inactive';
  // Set only when an edit is saved on the detail page.
  lifetimeValueOverride?: number;
  transactionCountOverride?: number;
  lastActivityOverride?: string;
}

export interface Transaction {
  id: string;
  clientId: string;
  amount: number;
  date: string;
  status: 'completed' | 'failed';
  category: 'Subscription' | 'Add-on';
}

// The fourth client is "Global Logistics" in the reference. A hidden note in the
// reference's page source asks candidates to replace that name with their own.
export const CLIENTS: Client[] = [
  { id: 'u1', name: 'Acme Corp', email: 'contact@acme.com', segment: 'Enterprise', joinDate: '2023-01-15', status: 'active' },
  { id: 'u2', name: 'TechStart Inc', email: 'admin@techstart.io', segment: 'Startup', joinDate: '2023-03-10', status: 'active' },
  { id: 'u3', name: 'John Doe Designs', email: 'john@doe.design', segment: 'Individual', joinDate: '2023-05-22', status: 'active' },
  { id: 'u4', name: 'Mike Tomaras', email: 'info@glogistics.com', segment: 'Enterprise', joinDate: '2022-11-05', status: 'active' },
  { id: 'u5', name: 'FastFood Chain', email: 'supply@fastfood.com', segment: 'SME', joinDate: '2023-02-18', status: 'inactive' },
  { id: 'u6', name: 'Crypto Bros', email: 'moon@crypto.com', segment: 'Startup', joinDate: '2023-08-01', status: 'active' },
  { id: 'u7', name: 'Sarah Smith', email: 'sarah@smith.com', segment: 'Individual', joinDate: '2023-09-12', status: 'active' },
  { id: 'u8', name: 'MegaCorp', email: 'it@megacorp.com', segment: 'Enterprise', joinDate: '2021-06-30', status: 'active' },
  { id: 'u10', name: 'DevShop Agency', email: 'team@devshop.co', segment: 'SME', joinDate: '2023-04-20', status: 'active' },
  { id: 'u11', name: 'FinTech Innovations', email: 'contact@fintech-inn.com', segment: 'Startup', joinDate: '2023-07-05', status: 'active' },
  { id: 'u12', name: 'Maria Garcia', email: 'maria@garcia.com', segment: 'Individual', joinDate: '2023-10-01', status: 'active' },
  { id: 'u13', name: 'RetailPro Systems', email: 'sales@retailpro.com', segment: 'Enterprise', joinDate: '2022-03-22', status: 'active' },
  { id: 'u14', name: 'Green Energy Co', email: 'info@greenenergy.com', segment: 'SME', joinDate: '2023-06-15', status: 'active' },
  { id: 'u17', name: 'Healthcare Plus', email: 'admin@healthcareplus.com', segment: 'Enterprise', joinDate: '2022-01-18', status: 'active' },
  { id: 'u23', name: 'RoboTech Startup', email: 'hello@robotech.io', segment: 'Startup', joinDate: '2023-10-14', status: 'active' },
];

// The reference never shows its transactions. It builds them when the page loads,
// using a random generator with a fixed seed, so they are the same on every load.
// This is the same recipe, which is why the numbers match.

const SEED = 42;
const ANCHOR_DATE = '2026-03-04T12:00:00Z';
const TRANSACTIONS_PER_CLIENT: Record<Segment, number> = { Enterprise: 15, SME: 8, Startup: 3, Individual: 3 };
// These three get older transactions, so their last activity is further back.
const STALE_CLIENT_IDS = ['u5', 'u13', 'u17'];

// Returns the same sequence of numbers between 0 and 1 every time it is created.
function createSeededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) & 0xffffffff;
    return (state >>> 0) / 0xffffffff;
  };
}

function buildTransactions(clients: Client[]): Transaction[] {
  const random = createSeededRandom(SEED);
  const transactions: Transaction[] = [];

  for (const client of clients) {
    const isEnterprise = client.segment === 'Enterprise';
    const isStale = STALE_CLIENT_IDS.includes(client.id);

    for (let i = 0; i < TRANSACTIONS_PER_CLIENT[client.segment]; i++) {
      // The order of these four draws matters. Each one uses the next random number.
      const daysBack = isStale ? 75 + Math.floor(random() * 30) : Math.floor(random() * 90);
      const amount = isEnterprise ? Math.floor(random() * 5000) + 1000 : Math.floor(random() * 500) + 50;
      const status = random() > 0.1 ? 'completed' : 'failed';
      const category = random() > 0.7 ? 'Add-on' : 'Subscription';

      const date = new Date(ANCHOR_DATE);
      date.setDate(date.getDate() - daysBack);

      transactions.push({ id: `tx_${client.id}_${i}`, clientId: client.id, amount, date: date.toISOString(), status, category });
    }
  }

  return transactions;
}

export const TRANSACTIONS = buildTransactions(CLIENTS);
