import { motion } from 'framer-motion';
import useBillStore from '../store/useBillStore';
import { EmptyBoxIcon } from './Icons';

const cardBorderAccents = [
  'border-red-500/30 hover:border-red-500/55',
  'border-rose-500/30 hover:border-rose-500/55',
  'border-amber-500/30 hover:border-amber-500/55',
  'border-orange-500/30 hover:border-orange-500/55',
  'border-violet-500/30 hover:border-violet-500/55',
  'border-fuchsia-500/30 hover:border-fuchsia-500/55',
  'border-sky-500/30 hover:border-sky-500/55',
  'border-emerald-500/30 hover:border-emerald-500/55',
];

const nameColorAccents = [
  'text-red-400',
  'text-rose-400',
  'text-amber-400',
  'text-orange-400',
  'text-violet-400',
  'text-fuchsia-400',
  'text-sky-400',
  'text-emerald-400',
];

const barColors = [
  'bg-red-500',
  'bg-rose-500',
  'bg-amber-500',
  'bg-orange-500',
  'bg-violet-500',
  'bg-fuchsia-500',
  'bg-sky-500',
  'bg-emerald-500',
];

const avatarGradients = [
  'from-red-500 to-rose-600',
  'from-rose-500 to-pink-600',
  'from-amber-500 to-orange-600',
  'from-orange-500 to-red-600',
  'from-violet-500 to-purple-600',
  'from-fuchsia-500 to-pink-600',
  'from-sky-500 to-blue-600',
  'from-emerald-500 to-teal-600',
];

const getInitials = (name) => {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

export default function BillSummary() {
  const {
    taxPercent,
    servicePercent,
    setTaxPercent,
    setServicePercent,
    getSummary,
    getGrandTotal,
    items,
    people,
  } = useBillStore();

  const summary = getSummary();
  const grandTotal = getGrandTotal();

  const formatRupiah = (num) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(num);
  };

  if (items.length === 0 || people.length === 0) {
    return (
      <div className="text-center py-12 border border-dashed border-zinc-800/90 rounded-2xl bg-zinc-900/20 text-zinc-500">
        <div className="animate-bounce-subtle">
          <EmptyBoxIcon className="w-9 h-9 mx-auto mb-3 text-zinc-600" />
        </div>
        <p className="text-sm font-medium text-zinc-300">No data to calculate</p>
        <p className="text-xs text-zinc-500 mt-1">
          Please add items, people, and allocations first.
        </p>
      </div>
    );
  }

  const summaryEntries = Object.entries(summary);

  return (
    <div className="space-y-6">
      {/* Tax & Service Settings with Quick Presets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 p-4 bg-zinc-900/45 border border-zinc-800/80 rounded-2xl">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
              Tax (%)
            </label>
            <div className="flex items-center gap-1">
              {[0, 10, 11].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTaxPercent(preset)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold transition-colors cursor-pointer ${taxPercent === preset
                    ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                    : 'bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 border border-transparent'
                    }`}
                >
                  {preset}%
                </button>
              ))}
            </div>
          </div>
          <div className="relative">
            <input
              type="number"
              value={taxPercent || ''}
              onChange={(e) => setTaxPercent(e.target.value)}
              placeholder="0"
              min="0"
              max="100"
              step="0.1"
              className="w-full px-3.5 py-2 bg-zinc-950/70 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all duration-200 text-sm font-mono"
            />
            <span className="absolute right-3.5 top-2.5 text-xs text-zinc-500 font-mono">%</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
              Service Charge (%)
            </label>
            <div className="flex items-center gap-1">
              {[0, 5, 10].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setServicePercent(preset)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold transition-colors cursor-pointer ${servicePercent === preset
                    ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                    : 'bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 border border-transparent'
                    }`}
                >
                  {preset}%
                </button>
              ))}
            </div>
          </div>
          <div className="relative">
            <input
              type="number"
              value={servicePercent || ''}
              onChange={(e) => setServicePercent(e.target.value)}
              placeholder="0"
              min="0"
              max="100"
              step="0.1"
              className="w-full px-3.5 py-2 bg-zinc-950/70 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all duration-200 text-sm font-mono"
            />
            <span className="absolute right-3.5 top-2.5 text-xs text-zinc-500 font-mono">%</span>
          </div>
        </div>
      </div>

      {/* Share Distribution Stacked Bar */}
      {grandTotal > 0 && (
        <div className="p-4 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-zinc-300 uppercase tracking-wider text-[11px]">
              Bill Share Distribution
            </span>
            <span className="text-zinc-500 font-mono text-[11px]">100%</span>
          </div>
          <div className="h-3 w-full rounded-full bg-zinc-800/80 overflow-hidden flex gap-0.5 p-0.5">
            {summaryEntries.map(([personId, data], index) => {
              const pct = grandTotal > 0 ? (data.total / grandTotal) * 100 : 0;
              if (pct <= 0) return null;
              return (
                <motion.div
                  key={personId}
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.5, delay: index * 0.05, ease: 'easeOut' }}
                  className={`h-full rounded-full ${barColors[index % barColors.length]}`}
                  title={`${data.name}: ${pct.toFixed(1)}%`}
                />
              );
            })}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-0.5">
            {summaryEntries.map(([personId, data], index) => {
              const pct = grandTotal > 0 ? (data.total / grandTotal) * 100 : 0;
              return (
                <div key={personId} className="flex items-center gap-1.5 text-xs text-zinc-400">
                  <span
                    className={`w-2 h-2 rounded-full ${barColors[index % barColors.length]}`}
                  />
                  <span className="text-zinc-300 font-medium">{data.name}</span>
                  <span className="font-mono text-zinc-500">{pct.toFixed(0)}%</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Per Person Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {summaryEntries.map(([personId, data], index) => {
          const nameAccent = nameColorAccents[index % nameColorAccents.length];
          const borderAccent = cardBorderAccents[index % cardBorderAccents.length];
          const gradient = avatarGradients[index % avatarGradients.length];
          const sharePct = grandTotal > 0 ? Math.round((data.total / grandTotal) * 100) : 0;

          return (
            <motion.div
              key={personId}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: index * 0.06 }}
              className={`rounded-2xl border bg-zinc-900/55 p-4 transition-all duration-200 flex flex-col justify-between hover-lift ${borderAccent}`}
            >
              <div>
                <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3 mb-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center text-white text-xs font-bold shadow-sm shrink-0`}
                    >
                      {getInitials(data.name)}
                    </div>
                    <h3 className={`text-base font-semibold truncate ${nameAccent}`}>
                      {data.name}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 font-medium">
                      {data.items.length} {data.items.length === 1 ? 'item' : 'items'}
                    </span>
                    {grandTotal > 0 && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-zinc-950/70 border border-zinc-800 text-zinc-400 font-mono">
                        {sharePct}%
                      </span>
                    )}
                  </div>
                </div>

                {data.items.length > 0 ? (
                  <div className="space-y-1.5 mb-4">
                    {data.items.map((item, i) => (
                      <div key={i} className="flex justify-between items-baseline text-xs">
                        <span className="text-zinc-300 truncate pr-2">
                          {item.name}
                          {item.sharedWith > 1 && (
                            <span className="text-zinc-500 ml-1">(÷{item.sharedWith})</span>
                          )}
                        </span>
                        <span className="font-mono text-zinc-300 whitespace-nowrap">
                          {formatRupiah(item.yourShare)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500 mb-4 italic">No items allocated</p>
                )}
              </div>

              <div className="border-t border-zinc-800/80 pt-2.5 space-y-1 text-xs">
                <div className="flex justify-between text-zinc-400">
                  <span>Subtotal</span>
                  <span className="font-mono">{formatRupiah(data.subtotal)}</span>
                </div>
                {taxPercent > 0 && (
                  <div className="flex justify-between text-zinc-500">
                    <span>Tax ({taxPercent}%)</span>
                    <span className="font-mono">{formatRupiah(data.tax)}</span>
                  </div>
                )}
                {servicePercent > 0 && (
                  <div className="flex justify-between text-zinc-500">
                    <span>Service ({servicePercent}%)</span>
                    <span className="font-mono">{formatRupiah(data.service)}</span>
                  </div>
                )}
                <div className="flex justify-between items-baseline font-semibold text-sm pt-2 mt-1 border-t border-zinc-800/50 text-zinc-100">
                  <span>Total Due</span>
                  <span className={`font-mono text-base ${nameAccent}`}>
                    {formatRupiah(data.total)}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Grand Total Hero Card */}
      <div className="relative overflow-hidden rounded-2xl border border-red-500/35 bg-gradient-to-r from-zinc-900 via-zinc-900 to-red-950/45 p-5 shadow-lg shadow-red-950/20 hover-lift">
        <div className="absolute inset-0 shimmer-bg pointer-events-none" />
        <div className="flex justify-between items-center relative z-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-red-400 block mb-0.5">
              Grand Total
            </span>
            <span className="text-xs text-zinc-400">
              Includes taxes & service fees
            </span>
          </div>
          <span className="text-2xl sm:text-3xl font-extrabold font-mono text-red-300 tracking-tight">
            {formatRupiah(grandTotal)}
          </span>
        </div>
      </div>
    </div>
  );
}
