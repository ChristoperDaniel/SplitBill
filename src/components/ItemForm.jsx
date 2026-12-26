import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useBillStore from '../store/useBillStore';
import { PlusIcon, EditIcon, TrashIcon, CheckIcon, EmptyBoxIcon } from './Icons';

export default function ItemForm() {
  const { items, addItem, removeItem, updateItem } = useBillStore();
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [price, setPrice] = useState('');
  const [editingId, setEditingId] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !price) return;

    if (editingId) {
      updateItem(editingId, {
        name: name.trim(),
        quantity: parseInt(quantity) || 1,
        price: parseFloat(price) || 0,
      });
      setEditingId(null);
    } else {
      addItem({
        name: name.trim(),
        quantity: parseInt(quantity) || 1,
        price: parseFloat(price) || 0,
      });
    }
    setName('');
    setQuantity(1);
    setPrice('');
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setName(item.name);
    setQuantity(item.quantity);
    setPrice(item.price.toString());
  };

  const cancelEdit = () => {
    setEditingId(null);
    setName('');
    setQuantity(1);
    setPrice('');
  };

  const formatRupiah = (num) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(num);
  };

  const previewSubtotal = (parseInt(quantity) || 0) * (parseFloat(price) || 0);

  return (
    <div className="space-y-6">
      {/* Glassmorphic Input Container */}
      <form
        onSubmit={handleSubmit}
        className={`p-4 rounded-2xl border transition-colors duration-300 ${
          editingId
            ? 'bg-red-950/15 border-red-500/40'
            : 'bg-zinc-900/45 border-zinc-800/80'
        }`}
      >
        {editingId && (
          <div className="flex items-center justify-between text-xs text-red-400 font-medium mb-3 pb-2 border-b border-red-500/20">
            <span>Editing item</span>
            <button
              type="button"
              onClick={cancelEdit}
              className="text-zinc-400 hover:text-zinc-200 cursor-pointer"
            >
              Cancel edit
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6">
            <label className="block text-[11px] font-semibold text-zinc-400 mb-1.5 uppercase tracking-wider">
              Item Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Pizza, Pasta, Drinks"
              className="w-full px-3.5 py-2.5 bg-zinc-950/70 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all duration-200 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold text-zinc-400 mb-1.5 uppercase tracking-wider">
              Qty
            </label>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              min="1"
              className="w-full px-3.5 py-2.5 bg-zinc-950/70 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all duration-200 text-sm font-mono text-center"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="block text-[11px] font-semibold text-zinc-400 mb-1.5 uppercase tracking-wider">
              Unit Price (IDR)
            </label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0"
              min="0"
              className="w-full px-3.5 py-2.5 bg-zinc-950/70 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all duration-200 text-sm font-mono"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-zinc-800/60">
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl text-sm transition-colors duration-200 shadow-md shadow-red-600/20 cursor-pointer group/add"
            >
              {editingId ? (
                <>
                  <CheckIcon className="w-4 h-4" />
                  Save Changes
                </>
              ) : (
                <>
                  <span className="transition-transform duration-200 group-hover/add:rotate-90">
                    <PlusIcon className="w-4 h-4" />
                  </span>
                  Add Item
                </>
              )}
            </motion.button>

            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium rounded-xl text-sm transition-colors cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>

          {previewSubtotal > 0 && (
            <motion.div
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-xs text-zinc-400 font-mono bg-zinc-950/60 px-3 py-1.5 rounded-lg border border-zinc-800/80"
            >
              Line total:{' '}
              <span className="text-red-400 font-semibold">
                {formatRupiah(previewSubtotal)}
              </span>
            </motion.div>
          )}
        </div>
      </form>

      {/* Items Table */}
      {items.length > 0 ? (
        <div className="border border-zinc-800/80 rounded-2xl overflow-hidden bg-zinc-900/35">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800/80 bg-zinc-950/70 text-zinc-400 text-[11px] uppercase tracking-wider">
                  <th className="text-left py-3 px-4 font-semibold">Item</th>
                  <th className="text-center py-3 px-3 font-semibold">Qty</th>
                  <th className="text-right py-3 px-4 font-semibold">Price</th>
                  <th className="text-right py-3 px-4 font-semibold">Subtotal</th>
                  <th className="text-center py-3 px-4 font-semibold w-24">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.tr
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                      className={`hover:bg-zinc-800/30 transition-colors group text-zinc-200 ${
                        editingId === item.id ? 'bg-red-500/5' : ''
                      }`}
                    >
                      <td className="py-3 px-4 font-medium text-zinc-100">{item.name}</td>
                      <td className="py-3 px-3 text-center">
                        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-zinc-800/80 text-zinc-300 font-mono text-xs">
                          {item.quantity}x
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right text-zinc-400 font-mono text-xs">
                        {formatRupiah(item.price)}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-zinc-100 font-mono text-xs">
                        {formatRupiah(item.quantity * item.price)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex justify-center items-center gap-1">
                          <button
                            onClick={() => handleEdit(item)}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-800 transition-all duration-150 cursor-pointer"
                            title="Edit"
                          >
                            <EditIcon className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-zinc-800 transition-all duration-150 cursor-pointer"
                            title="Delete"
                          >
                            <TrashIcon className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
              <tfoot>
                <tr className="border-t border-zinc-800 bg-zinc-950/70 font-semibold">
                  <td colSpan="3" className="py-3.5 px-4 text-zinc-400 text-right text-xs uppercase tracking-wider">
                    Items Total ({items.length})
                  </td>
                  <td className="py-3.5 px-4 text-right text-red-400 font-mono text-sm">
                    {formatRupiah(items.reduce((sum, item) => sum + item.quantity * item.price, 0))}
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 border border-dashed border-zinc-800/90 rounded-2xl bg-zinc-900/20 text-zinc-500">
          <div className="animate-bounce-subtle">
            <EmptyBoxIcon className="w-9 h-9 mx-auto mb-3 text-zinc-600" />
          </div>
          <p className="text-sm font-medium text-zinc-300">No items added yet</p>
          <p className="text-xs text-zinc-500 mt-1">
            Add items along with their quantity and price using the form above.
          </p>
        </div>
      )}
    </div>
  );
}
