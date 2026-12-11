import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Card } from '../components/Card';
import type { Client } from '../data';
import { formatDate, formatStartDate, getClientStats } from '../formulas';
import { useStore } from '../store';

// The number of rows per page follows the window height. These are the
// reference's numbers. Real rows are taller than 57px, so the page can still
// scroll a little. That is how the reference behaves, so it is kept.
const ROW_HEIGHT = 57;
const PAGINATION_HEIGHT = 52;
const BOTTOM_GAP = 24;
const MIN_ROWS = 3;

const SEGMENT_COLOURS: Partial<Record<Client['segment'], string>> = {
  Enterprise: 'bg-purple-100 text-purple-800',
  SME: 'bg-blue-100 text-blue-800',
};

const PAGE_ARROW_CLASS =
  'p-2 rounded-lg bg-white shadow-sm border border-gray-100 text-gray-600 hover:bg-gray-50 hover:shadow-md transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:shadow-sm';

function SegmentBadge({ segment }: { segment: Client['segment'] }) {
  const colours = SEGMENT_COLOURS[segment] ?? 'bg-gray-100 text-gray-800';
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colours}`}>{segment}</span>;
}

function StatusBadge({ status }: { status: Client['status'] }) {
  const isActive = status === 'active';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
        isActive ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-600'
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-green-500' : 'bg-gray-400'}`} />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

export function Dashboard() {
  const { clients, transactions } = useStore();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const tableBody = useRef<HTMLTableSectionElement>(null);

  const fitRowsToWindow = useCallback(() => {
    if (!tableBody.current) return;
    const top = tableBody.current.getBoundingClientRect().top;
    const room = window.innerHeight - top - PAGINATION_HEIGHT - BOTTOM_GAP;
    setRowsPerPage(Math.max(MIN_ROWS, Math.floor(room / ROW_HEIGHT)));
  }, []);

  useEffect(() => {
    const timer = setTimeout(fitRowsToWindow, 50);
    window.addEventListener('resize', fitRowsToWindow);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', fitRowsToWindow);
    };
  }, [fitRowsToWindow]);

  const pageCount = Math.ceil(clients.length / rowsPerPage);

  // A taller window means fewer pages. Go back to page 1 if the current one is gone.
  useEffect(() => {
    if (page > pageCount) setPage(1);
  }, [page, pageCount]);

  const firstIndex = (page - 1) * rowsPerPage;
  const lastIndex = Math.min(firstIndex + rowsPerPage, clients.length);
  const visibleClients = clients.slice(firstIndex, lastIndex);

  return (
    <div className="space-y-6">
      <header className="mb-2">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Eloquent Case Study</h1>
      </header>

      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-gray-900">Client Entities</h2>
        </div>

        <div className="space-y-4">
          <Card noPadding className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F9F6F0] text-gray-600 font-medium border border-gray-200">
                  <tr>
                    <th className="px-6 py-4">Client Name</th>
                    <th className="px-6 py-4">Segment</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Start Date</th>
                    <th className="px-6 py-4 text-right">Total Spent</th>
                    <th className="px-6 py-4 text-right">Transactions</th>
                    <th className="px-6 py-4">Last Active</th>
                    <th className="px-6 py-4" />
                  </tr>
                </thead>
                <tbody ref={tableBody} className="divide-y divide-gray-50">
                  {visibleClients.map((client) => {
                    const stats = getClientStats(client, transactions);
                    return (
                      <tr
                        key={client.id}
                        onClick={() => navigate(`/user/${client.id}`)}
                        className="hover:bg-gray-50/50 transition-colors cursor-pointer group"
                      >
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">{client.name}</div>
                          <div className="text-xs text-gray-400">{client.email}</div>
                        </td>
                        <td className="px-6 py-4">
                          <SegmentBadge segment={client.segment} />
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={client.status} />
                        </td>
                        <td className="px-6 py-4 text-gray-600">{formatStartDate(client.joinDate)}</td>
                        {/* The $ and the number are two pieces of text, as in the reference.
                            One joined string spaces the letters a fraction of a pixel differently. */}
                        <td className="px-6 py-4 text-right font-medium text-gray-900">${stats.totalSpent.toLocaleString()}</td>
                        <td className="px-6 py-4 text-right text-gray-600">{stats.transactionCount}</td>
                        <td className="px-6 py-4 text-gray-600">{formatDate(stats.lastActivity)}</td>
                        <td className="px-6 py-4 text-right">
                          <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-[#57288F] transition-colors inline-block" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {pageCount > 1 && (
            <div className="bg-[#F9F6F0] pt-3 pb-2 -mx-1 px-1">
              <div className="flex items-center justify-between px-2">
                <div className="text-sm text-gray-500">
                  Showing {firstIndex + 1}-{lastIndex} of{' '}
                  {clients.length} entities
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setPage(page - 1)} disabled={page === 1} className={PAGE_ARROW_CLASS}>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
                      <button
                        key={pageNumber}
                        onClick={() => setPage(pageNumber)}
                        className={`min-w-[2.5rem] px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                          pageNumber === page
                            ? 'bg-[#57288F] text-white shadow-md'
                            : 'bg-white text-gray-600 shadow-sm border border-gray-100 hover:bg-gray-50 hover:shadow-md'
                        }`}
                      >
                        {pageNumber}
                      </button>
                    ))}
                  </div>
                  <button onClick={() => setPage(page + 1)} disabled={page === pageCount} className={PAGE_ARROW_CLASS}>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
