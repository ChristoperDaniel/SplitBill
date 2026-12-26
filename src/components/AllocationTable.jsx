import { motion } from 'framer-motion';
import useBillStore from '../store/useBillStore';
import { CheckIcon, EmptyBoxIcon } from './Icons';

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

export default function AllocationTable() {
  const { items, people, allocations, toggleAllocation, selectAllForItem } = useBillStore();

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
        <p className="text-sm font-medium text-zinc-300">
          {items.length === 0 && people.length === 0
            ? 'Add items and people first.'
            : items.length === 0
            ? 'Add items first.'
            : 'Add people first.'}
        </p>
        <p className="text-xs text-zinc-500 mt-1">
          Both items and people are required to allocate expenses.
        </p>
      </div>
    );
  }

  const getShareCount = (itemId) => {
    return people.filter((p) => allocations[`${itemId}:${p.id}`]).length;
  };

  const isAllSelected = (itemId) => {
    return people.every((p) => allocations[`${itemId}:${p.id}`]);
  };

  const assignedItemsCount = items.filter((item) => getShareCount(item.id) > 0).length;
  const progressPercent = Math.round((assignedItemsCount / items.length) * 100);

  const handleSplitAllEqually = () => {
    items.forEach((item) => {
      if (!isAllSelected(item.id)) {
        selectAllForItem(item.id);
      }
    });
  };

  return (
    <div className="space-y-4">
      {/* Progress & Quick Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-zinc-900/45 border border-zinc-800/80">
        <div className="flex-1 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-400 font-medium">
              Allocation progress
            </span>
            <span className="font-mono text-zinc-200 font-semibold">
              {assignedItemsCount} / {items.length} items
            </span>
          </div>
          <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-red-600 to-rose-400 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            />
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={handleSplitAllEqually}
          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700/70 transition-colors cursor-pointer whitespace-nowrap"
        >
          Split All Equally
        </motion.button>
      </div>

      {/* Matrix Table */}
      <div className="border border-zinc-800/80 rounded-2xl overflow-hidden bg-zinc-900/35">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-800/80 bg-zinc-950/70 text-zinc-400 text-[11px] uppercase tracking-wider">
                <th className="text-left py-3.5 px-4 font-semibold min-w-[160px]">Item</th>
                <th className="text-right py-3.5 px-3 font-semibold min-w-[100px]">Total</th>
                {people.map((person, index) => (
                  <th
                    key={person.id}
                    className="text-center py-3 px-2.5 font-semibold min-w-[84px]"
                  >
                    <div className="flex flex-col items-center gap-1">
                      <span
                        className={`w-6 h-6 rounded-full bg-gradient-to-br ${
                          avatarGradients[index % avatarGradients.length]
                        } text-white text-[10px] font-bold flex items-center justify-center shadow-sm`}
                      >
                        {getInitials(person.name)}
                      </span>
                      <span className="block truncate max-w-[80px] text-zinc-300 font-semibold text-[11px] normal-case">
                        {person.name}
                      </span>
                    </div>
                  </th>
                ))}
                <th className="text-center py-3.5 px-3 font-semibold min-w-[75px]">All</th>
                <th className="text-right py-3.5 px-4 font-semibold min-w-[115px]">Per Person</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {items.map((item) => {
                const totalPrice = item.quantity * item.price;
                const shareCount = getShareCount(item.id);
                const perPerson = shareCount > 0 ? totalPrice / shareCount : 0;
                const allSelected = isAllSelected(item.id);

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-zinc-800/30 transition-colors text-zinc-200"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            shareCount > 0 ? 'bg-red-400' : 'bg-zinc-700'
                          }`}
                        />
                        <div>
                          <div className="font-medium text-zinc-100 text-sm">{item.name}</div>
                          <div className="text-xs text-zinc-500 font-mono">
                            {item.quantity}x {formatRupiah(item.price)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-medium text-zinc-300 font-mono text-xs">
                      {formatRupiah(totalPrice)}
                    </td>
                    {people.map((person) => {
                      const key = `${item.id}:${person.id}`;
                      const isAllocated = !!allocations[key];
                      return (
                        <td key={person.id} className="py-3 px-2.5 text-center">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.82 }}
                            onClick={() => toggleAllocation(item.id, person.id)}
                            className={`w-7 h-7 rounded-lg border cursor-pointer inline-flex items-center justify-center transition-colors duration-150 ${
                              isAllocated
                                ? 'bg-red-600 border-red-500 text-white shadow-sm shadow-red-600/30'
                                : 'bg-zinc-950/60 border-zinc-700/80 text-transparent hover:border-zinc-500 hover:bg-zinc-800'
                            }`}
                            title={`${person.name} for ${item.name}`}
                          >
                            <motion.div
                              initial={false}
                              animate={{ scale: isAllocated ? 1 : 0.4, opacity: isAllocated ? 1 : 0 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                            >
                              <CheckIcon className="w-3.5 h-3.5" />
                            </motion.div>
                          </motion.button>
                        </td>
                      );
                    })}
                    <td className="py-3 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => selectAllForItem(item.id)}
                        className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition-all duration-150 cursor-pointer ${
                          allSelected
                            ? 'bg-red-500/15 border-red-500/40 text-red-400 hover:bg-red-500/25'
                            : 'bg-zinc-800/80 border-zinc-700/80 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-700'
                        }`}
                      >
                        {allSelected ? 'Clear' : 'Select'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs">
                      {shareCount > 0 ? (
                        <span className="font-semibold text-red-400">
                          {formatRupiah(perPerson)}
                        </span>
                      ) : (
                        <span className="text-zinc-600">-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
