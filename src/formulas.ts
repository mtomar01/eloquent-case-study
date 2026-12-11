import type { Client, Transaction } from './data';

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const CHURN_WINDOW_DAYS = 60;
const HIGH_VALUE_SEGMENTS = ['Enterprise', 'SME'];

const sum = (numbers: number[]) => numbers.reduce((total, n) => total + n, 0);

const isCompleted = (transaction: Transaction) => transaction.status === 'completed';

// The values shown for one client in the table and on the detail page.
// A saved edit (an override) always wins over the transactions.
export function getClientStats(client: Client, transactions: Transaction[]) {
  const completed = transactions.filter((t) => t.clientId === client.id && isCompleted(t));
  const latest = [...completed].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];

  return {
    totalSpent: client.lifetimeValueOverride ?? sum(completed.map((t) => t.amount)),
    transactionCount: client.transactionCountOverride ?? completed.length,
    // ISO date, or an empty string when the client has no activity.
    lastActivity: client.lastActivityOverride || (latest ? latest.date : ''),
  };
}

// Part of a day counts as a full day, and dates in the future count too.
function isWithinDays(isoDate: string, days: number) {
  const elapsed = Math.abs(Date.now() - new Date(isoDate).getTime());
  return Math.ceil(elapsed / DAY_IN_MS) <= days;
}

export function getKpis(clients: Client[], transactions: Transaction[]) {
  // Avg Customer LTV: Total Spent of every client, divided by the number of clients.
  const totalSpent = sum(clients.map((client) => getClientStats(client, transactions).totalSpent));
  const avgCustomerLtv = Math.round(clients.length > 0 ? totalSpent / clients.length : 0);

  // Enterprise Revenue: share of completed transaction money that comes from
  // Enterprise clients. Like the reference, this reads the transactions directly,
  // so a saved Lifetime Value does not change it.
  const enterpriseIds = new Set(clients.filter((client) => client.segment === 'Enterprise').map((client) => client.id));
  const completed = transactions.filter(isCompleted);
  const allRevenue = sum(completed.map((t) => t.amount));
  const enterpriseRevenue = sum(completed.filter((t) => enterpriseIds.has(t.clientId)).map((t) => t.amount));
  const enterpriseShare = (allRevenue > 0 ? (enterpriseRevenue / allRevenue) * 100 : 0).toFixed(1);

  // Churn Risk: active Enterprise or SME clients with no activity in the last 60 days,
  // measured from today's real date.
  const atRiskCount = clients.filter((client) => {
    if (client.status !== 'active' || !HIGH_VALUE_SEGMENTS.includes(client.segment)) return false;
    const { lastActivity } = getClientStats(client, transactions);
    return lastActivity ? !isWithinDays(lastActivity, CHURN_WINDOW_DAYS) : true;
  }).length;

  return { avgCustomerLtv, enterpriseShare, atRiskCount };
}

// Number and date text follow the visitor's browser language and time zone,
// exactly as the reference does.
export const formatMoney = (amount: number) => `$${amount.toLocaleString()}`;

export const formatDate = (isoDate: string) => (isoDate ? new Date(isoDate).toLocaleDateString() : 'Never');

// The table's Start Date is the one date that always uses the US style.
export const formatStartDate = (isoDate: string) =>
  new Date(isoDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
