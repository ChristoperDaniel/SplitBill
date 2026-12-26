import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nanoid } from './nanoid';

const useBillStore = create(
  persist(
    (set, get) => ({
      // Bill metadata
      billTitle: '',
      setBillTitle: (title) => set({ billTitle: title }),

      // Items: { id, name, quantity, price }
      items: [],
      addItem: (item) =>
        set((state) => ({
          items: [...state.items, { ...item, id: nanoid() }],
        })),
      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
          // Also remove allocations for this item
          allocations: Object.fromEntries(
            Object.entries(state.allocations).filter(([key]) => !key.startsWith(id + ':'))
          ),
        })),
      updateItem: (id, updates) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, ...updates } : item
          ),
        })),

      // People: { id, name }
      people: [],
      addPerson: (name) =>
        set((state) => ({
          people: [...state.people, { id: nanoid(), name }],
        })),
      removePerson: (id) =>
        set((state) => ({
          people: state.people.filter((p) => p.id !== id),
          // Also remove allocations for this person
          allocations: Object.fromEntries(
            Object.entries(state.allocations).filter(([key]) => !key.endsWith(':' + id))
          ),
        })),
      updatePerson: (id, name) =>
        set((state) => ({
          people: state.people.map((p) => (p.id === id ? { ...p, name } : p)),
        })),

      // Allocations: { "itemId:personId": true/false }
      allocations: {},
      toggleAllocation: (itemId, personId) =>
        set((state) => {
          const key = `${itemId}:${personId}`;
          const newAllocations = { ...state.allocations };
          if (newAllocations[key]) {
            delete newAllocations[key];
          } else {
            newAllocations[key] = true;
          }
          return { allocations: newAllocations };
        }),

      // Select all people for an item
      selectAllForItem: (itemId) =>
        set((state) => {
          const newAllocations = { ...state.allocations };
          const allSelected = state.people.every(
            (p) => newAllocations[`${itemId}:${p.id}`]
          );
          state.people.forEach((p) => {
            const key = `${itemId}:${p.id}`;
            if (allSelected) {
              delete newAllocations[key];
            } else {
              newAllocations[key] = true;
            }
          });
          return { allocations: newAllocations };
        }),

      // Tax & Service charge (percentage)
      taxPercent: 0,
      servicePercent: 0,
      setTaxPercent: (val) => set({ taxPercent: parseFloat(val) || 0 }),
      setServicePercent: (val) => set({ servicePercent: parseFloat(val) || 0 }),

      // Computed: get summary per person
      getSummary: () => {
        const { items, people, allocations, taxPercent, servicePercent } = get();
        const summary = {};

        people.forEach((person) => {
          summary[person.id] = {
            name: person.name,
            items: [],
            subtotal: 0,
          };
        });

        items.forEach((item) => {
          const totalItemPrice = item.quantity * item.price;
          const sharers = people.filter(
            (p) => allocations[`${item.id}:${p.id}`]
          );
          if (sharers.length === 0) return;

          const perPersonPrice = totalItemPrice / sharers.length;

          sharers.forEach((person) => {
            if (summary[person.id]) {
              summary[person.id].items.push({
                name: item.name,
                quantity: item.quantity,
                price: item.price,
                totalPrice: totalItemPrice,
                sharedWith: sharers.length,
                yourShare: perPersonPrice,
              });
              summary[person.id].subtotal += perPersonPrice;
            }
          });
        });

        // Apply tax and service
        const taxMultiplier = taxPercent / 100;
        const serviceMultiplier = servicePercent / 100;

        Object.values(summary).forEach((personSummary) => {
          personSummary.tax = personSummary.subtotal * taxMultiplier;
          personSummary.service = personSummary.subtotal * serviceMultiplier;
          personSummary.total =
            personSummary.subtotal + personSummary.tax + personSummary.service;
        });

        return summary;
      },

      // Get grand total
      getGrandTotal: () => {
        const summary = get().getSummary();
        return Object.values(summary).reduce((sum, p) => sum + p.total, 0);
      },

      // Reset everything & clear storage
      resetBill: () => {
        try {
          localStorage.removeItem('split-bill-storage');
        } catch (e) {
          console.error(e);
        }
        set({
          billTitle: '',
          items: [],
          people: [],
          allocations: {},
          taxPercent: 0,
          servicePercent: 0,
        });
      },
    }),
    {
      name: 'split-bill-storage', // Key in localStorage
      partialize: (state) => ({
        billTitle: state.billTitle,
        items: state.items,
        people: state.people,
        allocations: state.allocations,
        taxPercent: state.taxPercent,
        servicePercent: state.servicePercent,
      }),
    }
  )
);

export default useBillStore;
