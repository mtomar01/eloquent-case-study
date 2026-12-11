import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, Calendar, CreditCard, LoaderCircle, Mail, Pencil, Save, X } from 'lucide-react';
import { Card } from '../components/Card';
import type { Client, Segment } from '../data';
import { formatDate, getClientStats } from '../formulas';
import { useStore } from '../store';

const SEGMENTS: Segment[] = ['Enterprise', 'SME', 'Startup', 'Individual'];

const BUTTON_CLASS =
  'inline-flex items-center justify-center rounded-lg font-medium transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2 text-sm';

const INPUT_CLASS =
  'w-full py-2 text-sm font-bold bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#57288F] focus:ring-1 focus:ring-[#57288F]';

// A date input needs YYYY-MM-DD. Like the reference, this is the date in UTC.
const toDateInputValue = (isoDate: string) => (isoDate ? new Date(isoDate).toISOString().split('T')[0] : '');

export function ClientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { clients, transactions, updateClient } = useStore();

  // Like the reference, the page copies the client into its own state after the
  // first render. Until then, and for an unknown id, it shows "Loading entity...".
  const [client, setClient] = useState<Client>();
  const [segment, setSegment] = useState<Segment>('Individual');
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [lifetimeValue, setLifetimeValue] = useState(0);
  const [transactionCount, setTransactionCount] = useState(0);
  const [lastActivity, setLastActivity] = useState('');

  useEffect(() => {
    const found = clients.find((candidate) => candidate.id === id);
    if (!found) return;

    const stats = getClientStats(found, transactions);
    setClient(found);
    setSegment(found.segment);
    setLifetimeValue(stats.totalSpent);
    setTransactionCount(stats.transactionCount);
    setLastActivity(toDateInputValue(stats.lastActivity));
  }, [id, clients, transactions]);

  if (!client) {
    return <div className="p-8 text-center text-gray-500">Loading entity...</div>;
  }

  const stats = getClientStats(client, transactions);

  // Edits stay on this page until Save, so the KPIs do not move while typing.
  const save = async () => {
    setIsSaving(true);

    const changes: Partial<Client> = { segment };
    // The three numbers are only saved when the card is in edit mode.
    if (isEditing) {
      changes.lifetimeValueOverride = lifetimeValue;
      changes.transactionCountOverride = transactionCount;
      if (lastActivity) changes.lastActivityOverride = new Date(lastActivity).toISOString();
    }

    await updateClient(client.id, changes);
    setIsSaving(false);
    setIsEditing(false);
    navigate('/');
  };

  const toggleEditing = () => {
    // Cancel puts the three fields back to the saved values.
    if (isEditing) {
      setLifetimeValue(stats.totalSpent);
      setTransactionCount(stats.transactionCount);
      setLastActivity(toDateInputValue(stats.lastActivity));
    }
    setIsEditing(!isEditing);
  };

  return (
    <div className="space-y-6">
      <button onClick={() => navigate('/')} className="flex items-center text-gray-500 hover:text-[#57288F] transition-colors group">
        <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
        Back to Dashboard
      </button>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{client.name}</h1>
          <div className="flex items-center text-gray-500 text-sm">
            <span className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded text-xs font-medium mr-3">ID: {client.id}</span>
            <span>Joined {formatDate(client.joinDate)}</span>
          </div>
        </div>
        <button
          onClick={save}
          disabled={isSaving}
          className={`${BUTTON_CLASS} bg-[#4CA37D] text-white hover:bg-[#3d8566] focus:ring-[#4CA37D] shadow-md hover:shadow-lg`}
        >
          {isSaving && <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />}
          <Save className="w-4 h-4 mr-2" />
          Save Changes
        </button>
      </div>

      <div className="grid gap-6">
        <Card className="border-l-4 border-l-[#57288F]">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Entity Configuration</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Client Segment</label>
              <select
                value={segment}
                onChange={(event) => setSegment(event.target.value as Segment)}
                className="w-full px-4 py-2.5 rounded-lg border-gray-200 bg-gray-50 focus:bg-white focus:border-[#57288F] focus:ring-[#57288F] transition-all"
              >
                {SEGMENTS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <div className="px-4 py-2.5 bg-gray-50 rounded-lg text-gray-600 border border-gray-100 flex items-center justify-between">
                <span className="capitalize">{client.status}</span>
                <div className={`w-2 h-2 rounded-full ${client.status === 'active' ? 'bg-green-500' : 'bg-gray-400'}`} />
              </div>
            </div>
          </div>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <h3 className="text-sm font-medium text-gray-500 mb-4 flex items-center">
              <Building2 className="w-4 h-4 mr-2" /> Contact Details
            </h3>
            <div className="space-y-3">
              <div>
                <div className="text-xs text-gray-400">Email Address</div>
                <div className="text-gray-900 font-medium flex items-center">
                  <Mail className="w-3 h-3 mr-2 text-gray-400" />
                  {client.email}
                </div>
              </div>
            </div>
          </Card>

          <Card className={`transition-all duration-300 ${isEditing ? 'ring-2 ring-[#57288F]/20 shadow-md' : ''}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-500 flex items-center">
                <CreditCard className="w-4 h-4 mr-2" /> Financial Overview
              </h3>
              <button
                onClick={toggleEditing}
                className={`${BUTTON_CLASS} bg-transparent text-gray-600 hover:bg-gray-100 hover:text-gray-900 h-8 px-2 text-xs`}
              >
                {isEditing ? (
                  <span className="flex items-center text-gray-500">
                    <X className="w-3 h-3 mr-1" /> Cancel
                  </span>
                ) : (
                  <span className="flex items-center text-[#57288F]">
                    <Pencil className="w-3 h-3 mr-1" /> Edit
                  </span>
                )}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-gray-400 mb-1">Lifetime Value</div>
                {isEditing ? (
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">$</span>
                    <input
                      type="number"
                      value={lifetimeValue}
                      onChange={(event) => setLifetimeValue(Number(event.target.value))}
                      className={`${INPUT_CLASS} pl-8 pr-4 text-[#57288F]`}
                    />
                  </div>
                ) : (
                  <div className="text-xl font-bold text-[#57288F]">${stats.totalSpent.toLocaleString()}</div>
                )}
              </div>
              <div>
                <div className="text-xs text-gray-400 mb-1">Total Transactions</div>
                {isEditing ? (
                  <input
                    type="number"
                    value={transactionCount}
                    onChange={(event) => setTransactionCount(Number(event.target.value))}
                    className={`${INPUT_CLASS} px-4 text-gray-900`}
                  />
                ) : (
                  <div className="text-xl font-bold text-gray-900">{stats.transactionCount}</div>
                )}
              </div>
              <div className="col-span-2 pt-2 border-t border-gray-100">
                <div className="text-xs text-gray-400 mb-1">Last Activity</div>
                {isEditing ? (
                  <input
                    type="date"
                    value={lastActivity}
                    onChange={(event) => setLastActivity(event.target.value)}
                    className={`${INPUT_CLASS} px-4 text-gray-900`}
                  />
                ) : (
                  <div className="text-sm font-medium text-gray-700 flex items-center mt-1">
                    <Calendar className="w-3 h-3 mr-2 text-gray-400" />
                    {formatDate(stats.lastActivity)}
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
