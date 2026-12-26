import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useBillStore from '../store/useBillStore';
import { PlusIcon, EditIcon, TrashIcon, EmptyBoxIcon } from './Icons';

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

export default function PeopleForm() {
  const { people, addPerson, removePerson, updatePerson } = useBillStore();
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    addPerson(name.trim());
    setName('');
  };

  const handleEdit = (person) => {
    setEditingId(person.id);
    setEditName(person.name);
  };

  const handleSaveEdit = (id) => {
    if (!editName.trim()) return;
    updatePerson(id, editName.trim());
    setEditingId(null);
    setEditName('');
  };

  const handleKeyDown = (e, id) => {
    if (e.key === 'Enter') handleSaveEdit(id);
    if (e.key === 'Escape') {
      setEditingId(null);
      setEditName('');
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="flex gap-2.5 p-2 rounded-2xl bg-zinc-900/45 border border-zinc-800/80"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Person's name, e.g., Alex, Sarah, David..."
          className="flex-1 px-3.5 py-2.5 bg-zinc-950/60 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all duration-200 text-sm"
        />
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          type="submit"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl text-sm transition-colors duration-200 shadow-md shadow-red-600/20 whitespace-nowrap cursor-pointer group/add"
        >
          <span className="transition-transform duration-200 group-hover/add:rotate-90">
            <PlusIcon className="w-4 h-4" />
          </span>
          Add Person
        </motion.button>
      </form>

      {people.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          <AnimatePresence initial={false}>
            {people.map((person, index) => {
              const gradient = avatarGradients[index % avatarGradients.length];

              return (
                <motion.div
                  key={person.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                  className="group flex items-center justify-between gap-2.5 p-2.5 pr-3 rounded-xl border border-zinc-800/80 bg-zinc-900/50 hover:bg-zinc-900 hover:border-zinc-700/80 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center text-white text-xs font-bold shadow-sm shrink-0`}
                    >
                      {getInitials(person.name)}
                    </div>

                    {editingId === person.id ? (
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, person.id)}
                        onBlur={() => handleSaveEdit(person.id)}
                        autoFocus
                        className="bg-zinc-950 border border-red-500/60 rounded-lg px-2 py-1 text-sm text-zinc-100 focus:outline-none w-full font-medium"
                      />
                    ) : (
                      <span className="text-sm font-medium text-zinc-100 truncate">
                        {person.name}
                      </span>
                    )}
                  </div>

                  {editingId !== person.id && (
                    <div className="flex items-center gap-0.5 opacity-60 sm:opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <button
                        onClick={() => handleEdit(person)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
                        title="Edit name"
                      >
                        <EditIcon className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => removePerson(person.id)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-800 transition-colors cursor-pointer"
                        title="Delete"
                      >
                        <TrashIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      ) : (
        <div className="text-center py-12 border border-dashed border-zinc-800/90 rounded-2xl bg-zinc-900/20 text-zinc-500">
          <div className="animate-bounce-subtle">
            <EmptyBoxIcon className="w-9 h-9 mx-auto mb-3 text-zinc-600" />
          </div>
          <p className="text-sm font-medium text-zinc-300">No people added yet</p>
          <p className="text-xs text-zinc-500 mt-1">
            Add the names of everyone sharing the bill above.
          </p>
        </div>
      )}
    </div>
  );
}
