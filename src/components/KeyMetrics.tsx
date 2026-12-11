import { useMemo } from 'react';
import { CircleAlert, DollarSign, TrendingUp, type LucideIcon } from 'lucide-react';
import { formatMoney, getKpis } from '../formulas';
import { useStore } from '../store';
import { Card } from './Card';

interface Metric {
  title: string;
  value: string;
  subtitle: string;
  icon: LucideIcon;
}

function MetricCard({ title, value, subtitle, icon: Icon }: Metric) {
  // A leading dollar sign is drawn smaller than the number.
  const hasDollarSign = value.startsWith('$');
  const number = hasDollarSign ? value.slice(1) : value;

  return (
    <Card className="flex flex-col h-full hover:shadow-md transition-shadow duration-200">
      <div className="flex items-start justify-between mb-4">
        <div className="p-2.5 bg-[#F9F6F0] rounded-lg">
          <Icon className="w-5 h-5 text-[#57288F]" />
        </div>
      </div>
      <div className="mt-auto">
        <h3 className="text-xs font-medium text-gray-500 mb-1.5">{title}</h3>
        <div className="flex items-baseline mb-1.5">
          {hasDollarSign && <span className="text-lg font-semibold text-[#57288F] mr-0.5">$</span>}
          <span className="text-2xl font-bold text-[#57288F]">{number}</span>
        </div>
        <p className="text-xs text-gray-400 leading-relaxed">{subtitle}</p>
      </div>
    </Card>
  );
}

function Heading({ className }: { className: string }) {
  return (
    <div className={`flex items-center ${className}`}>
      <div className="w-8 h-8 bg-[#F9F6F0] rounded-lg flex items-center justify-center mr-3">
        <TrendingUp className="w-4 h-4 text-[#57288F]" />
      </div>
      <h2 className="text-lg font-bold text-gray-900">Key Metrics</h2>
    </div>
  );
}

// The three KPI cards. A fixed sidebar on wide screens, a swipeable strip on narrow ones.
export function KeyMetrics() {
  const { clients, transactions } = useStore();
  // Recalculated only when the saved data changes, never while someone is typing.
  const kpis = useMemo(() => getKpis(clients, transactions), [clients, transactions]);

  const metrics: Metric[] = [
    { title: 'Avg Customer LTV', value: formatMoney(kpis.avgCustomerLtv), subtitle: 'Average lifetime value per customer', icon: DollarSign },
    { title: 'Enterprise Revenue', value: `${kpis.enterpriseShare}%`, subtitle: 'Share of total transaction volume', icon: TrendingUp },
    { title: 'Churn Risk (High Value)', value: String(kpis.atRiskCount), subtitle: 'Enterprise/SME > 60 days', icon: CircleAlert },
  ];

  return (
    <>
      <aside className="hidden md:flex fixed left-0 top-0 h-screen w-[280px] lg:w-[300px] bg-[#F9F6F0] border-r border-gray-200 flex-col z-40">
        <div className="p-5 flex-1 overflow-y-auto">
          <Heading className="mb-6" />
          <div className="flex flex-col gap-4">
            {metrics.map((metric) => (
              <MetricCard key={metric.title} {...metric} />
            ))}
          </div>
        </div>
      </aside>

      <div className="md:hidden p-4 pb-0">
        <Heading className="mb-4" />
        <div className="flex gap-4 overflow-x-auto pb-4 snap-x">
          {metrics.map((metric) => (
            <div key={metric.title} className="min-w-[260px] snap-start">
              <MetricCard {...metric} />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
