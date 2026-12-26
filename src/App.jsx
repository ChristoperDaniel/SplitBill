import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useBillStore from './store/useBillStore';
import ItemForm from './components/ItemForm';
import PeopleForm from './components/PeopleForm';
import AllocationTable from './components/AllocationTable';
import BillSummary from './components/BillSummary';
import { generatePdf } from './utils/generatePdf';
import {
  LogoIcon,
  ItemIcon,
  PeopleIcon,
  AllocationIcon,
  SummaryIcon,
  ResetIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  DownloadIcon,
  CheckIcon,
} from './components/Icons';

const steps = [
  { id: 0, label: 'Items', icon: ItemIcon },
  { id: 1, label: 'People', icon: PeopleIcon },
  { id: 2, label: 'Allocation', icon: AllocationIcon },
  { id: 3, label: 'Summary', icon: SummaryIcon },
];

const stepVariants = {
  enter: (direction) => ({
    x: direction > 0 ? 28 : -28,
    opacity: 0,
    filter: 'blur(4px)',
  }),
  center: {
    x: 0,
    opacity: 1,
    filter: 'blur(0px)',
  },
  exit: (direction) => ({
    x: direction > 0 ? -28 : 28,
    opacity: 0,
    filter: 'blur(4px)',
  }),
};

function FloatingParticles() {
  const particles = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        size: Math.random() * 2.5 + 1,
        left: Math.random() * 100,
        top: Math.random() * 100,
        delay: Math.random() * 5,
        duration: Math.random() * 5 + 6,
        opacity: Math.random() * 0.25 + 0.05,
      })),
    []
  );

  return (
    <>
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle bg-red-400"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.left}%`,
            top: `${p.top}%`,
            opacity: p.opacity,
            animation: `float ${p.duration}s ease-in-out ${p.delay}s infinite`,
          }}
        />
      ))}
    </>
  );
}

export default function App() {
  const [activeStep, setActiveStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [confirmClear, setConfirmClear] = useState(false);

  const store = useBillStore();
  const {
    billTitle,
    setBillTitle,
    items,
    people,
    allocations,
    taxPercent,
    servicePercent,
    getSummary,
    getGrandTotal,
    resetBill,
  } = store;

  const handleStepChange = (newStep) => {
    if (newStep === activeStep) return;
    setDirection(newStep > activeStep ? 1 : -1);
    setActiveStep(newStep);
  };

  const handleGeneratePdf = () => {
    const summary = getSummary();
    const grandTotal = getGrandTotal();
    generatePdf({
      billTitle,
      items,
      people,
      allocations,
      taxPercent,
      servicePercent,
      summary,
      grandTotal,
    });
  };

  const handleReset = () => {
    resetBill();
    setConfirmClear(false);
    setDirection(-1);
    setActiveStep(0);
  };

  const canGoNext = () => {
    switch (activeStep) {
      case 0:
        return items.length > 0;
      case 1:
        return people.length > 0;
      case 2:
        return Object.keys(allocations).length > 0;
      default:
        return false;
    }
  };

  const itemsSubtotal = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const formatRupiahCompact = (num) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(num);

  const ActiveStepIcon = steps[activeStep].icon;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans relative selection:bg-red-500/30 selection:text-red-200">
      {/* Animated Ambient Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute inset-0 bg-grid-pattern" />
        <div className="absolute -top-44 left-1/2 -translate-x-1/2 w-[680px] h-[380px] bg-red-600/12 rounded-full blur-[130px] animate-float-slow" />
        <div className="absolute top-1/3 -right-24 w-[340px] h-[340px] bg-rose-600/8 rounded-full blur-[110px] animate-float-reverse" />
        <div className="absolute bottom-16 -left-16 w-[280px] h-[280px] bg-orange-500/6 rounded-full blur-[95px] animate-float" />
        <FloatingParticles />
      </div>

      {/* Header */}
      <header className="relative z-20 bg-zinc-950/75 backdrop-blur-xl border-b border-zinc-800/70 sticky top-0 animate-fade-in-down">
        <div className="max-w-4xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 group">
            <div className="relative p-1 rounded-xl bg-red-500/10 border border-red-500/20 transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-105">
              <LogoIcon className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-zinc-100 leading-none">
                Split Bill
              </h1>
              <p className="text-[11px] text-zinc-500 mt-0.5">Fair & Easy Expense Sharing</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Live Quick Stats Pill */}
            {(items.length > 0 || people.length > 0) && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900/80 border border-zinc-800/80 text-xs text-zinc-400"
              >
                <span className="text-zinc-200 font-semibold">{items.length}</span>
                <span>{items.length === 1 ? 'item' : 'items'}</span>
                <span className="text-zinc-700">·</span>
                <span className="text-zinc-200 font-semibold">{people.length}</span>
                <span>{people.length === 1 ? 'person' : 'people'}</span>
                {itemsSubtotal > 0 && (
                  <>
                    <span className="text-zinc-700">·</span>
                    <span className="font-mono text-red-400 font-semibold">
                      {formatRupiahCompact(itemsSubtotal)}
                    </span>
                  </>
                )}
              </motion.div>
            )}

            {/* Inline Two-Step Clear Data */}
            <AnimatePresence mode="wait">
              {confirmClear ? (
                <motion.div
                  key="confirm"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.15 }}
                  className="flex items-center gap-1.5 bg-red-950/50 border border-red-500/40 rounded-lg p-1"
                >
                  <button
                    onClick={handleReset}
                    className="px-2.5 py-1 rounded-md bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Confirm Clear
                  </button>
                  <button
                    onClick={() => setConfirmClear(false)}
                    className="px-2 py-1 rounded-md text-zinc-400 hover:text-zinc-200 text-xs font-medium transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </motion.div>
              ) : (
                <motion.button
                  key="clear-btn"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-red-400 hover:bg-zinc-900 border border-transparent hover:border-zinc-800 transition-all duration-200 cursor-pointer group/reset"
                  title="Clear all data & browser storage"
                >
                  <span className="transition-transform duration-300 group-hover/reset:rotate-[-180deg]">
                    <ResetIcon className="w-3.5 h-3.5" />
                  </span>
                  <span className="hidden sm:inline">Clear Data</span>
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-4xl w-full mx-auto px-4 py-6 sm:py-8">
        {/* Bill Title Input */}
        <div className="mb-5 animate-fade-in-up">
          <div className="relative group">
            <input
              type="text"
              value={billTitle}
              onChange={(e) => setBillTitle(e.target.value)}
              placeholder="Bill title (optional), e.g., Birthday Dinner or Weekend Trip"
              className="w-full px-4 py-3.5 bg-zinc-900/55 backdrop-blur-md border border-zinc-800/80 rounded-2xl text-sm sm:text-base font-medium text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-red-500/70 focus:ring-2 focus:ring-red-500/20 transition-all duration-300 shadow-lg shadow-black/20"
            />
            <div className="absolute inset-x-6 bottom-0 h-px bg-gradient-to-r from-transparent via-red-500/0 group-focus-within:via-red-500/60 to-transparent transition-all duration-500" />
          </div>
        </div>

        {/* Step Navigation with Framer Motion Sliding Pill */}
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2 p-1.5 mb-6 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 backdrop-blur-md">
          {steps.map((step) => {
            const Icon = step.icon;
            const isActive = activeStep === step.id;
            const isCompleted = activeStep > step.id;

            return (
              <button
                key={step.id}
                onClick={() => handleStepChange(step.id)}
                className={`relative flex items-center justify-center gap-2 py-2.5 px-2 rounded-xl text-xs sm:text-sm font-medium transition-colors duration-200 cursor-pointer z-10 ${
                  isActive
                    ? 'text-white'
                    : isCompleted
                      ? 'text-zinc-300 hover:text-white'
                      : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeStepPill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-b from-red-600/90 to-red-700/90 border border-red-400/30 shadow-lg shadow-red-600/25 -z-10"
                  />
                )}
                <span className="relative flex items-center">
                  {isCompleted ? (
                    <span className="w-4 h-4 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center">
                      <CheckIcon className="w-2.5 h-2.5" />
                    </span>
                  ) : (
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-zinc-500'}`} />
                  )}
                </span>
                <span className="truncate">{step.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Glass Card */}
        <div className="relative glass-card border border-zinc-800/80 rounded-3xl p-5 sm:p-7 overflow-hidden">
          {/* Top Specular Highlight Line */}
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red-500/45 to-transparent" />

          {/* Section Header */}
          <div className="flex items-center justify-between gap-3 mb-6 pb-4 border-b border-zinc-800/80">
            <div className="flex items-center gap-3">
              <motion.div
                key={`icon-${activeStep}`}
                initial={{ scale: 0.8, rotate: -8, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 350, damping: 24 }}
                className="p-2.5 rounded-xl bg-red-500/12 text-red-400 border border-red-500/25 shadow-inner"
              >
                <ActiveStepIcon className="w-5 h-5" />
              </motion.div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-bold text-zinc-100 tracking-tight">
                    {steps[activeStep].label}
                  </h2>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-zinc-800/90 text-zinc-400 border border-zinc-700/60">
                    Step {activeStep + 1}/4
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-0.5">
                  {activeStep === 0 && 'Add ordered items along with their quantity and unit price.'}
                  {activeStep === 1 && 'Add the names of everyone splitting the bill.'}
                  {activeStep === 2 && 'Assign who ordered or shared each item.'}
                  {activeStep === 3 && 'Review individual totals and download the PDF report.'}
                </p>
              </div>
            </div>
          </div>

          {/* Step Content with Directional AnimatePresence */}
          <div className="min-h-[240px]">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={activeStep}
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                {activeStep === 0 && <ItemForm />}
                {activeStep === 1 && <PeopleForm />}
                {activeStep === 2 && <AllocationTable />}
                {activeStep === 3 && <BillSummary />}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Navigation */}
          <div className="flex justify-between items-center mt-8 pt-5 border-t border-zinc-800/80">
            <button
              onClick={() => handleStepChange(Math.max(0, activeStep - 1))}
              disabled={activeStep === 0}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group/back ${
                activeStep === 0
                  ? 'text-zinc-700 cursor-not-allowed'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 border border-transparent hover:border-zinc-700/60 cursor-pointer'
              }`}
            >
              <span className="transition-transform duration-200 group-hover/back:-translate-x-1">
                <ArrowLeftIcon className="w-4 h-4" />
              </span>
              Back
            </button>

            <div className="flex items-center gap-2.5">
              {activeStep === 3 && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleGeneratePdf}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-semibold rounded-xl text-sm transition-all duration-200 shadow-lg shadow-red-600/25 cursor-pointer group/dl"
                >
                  <span className="transition-transform duration-200 group-hover/dl:translate-y-0.5">
                    <DownloadIcon className="w-4 h-4" />
                  </span>
                  Download PDF
                </motion.button>
              )}

              {activeStep < 3 && (
                <motion.button
                  whileHover={canGoNext() ? { scale: 1.02 } : {}}
                  whileTap={canGoNext() ? { scale: 0.97 } : {}}
                  onClick={() => handleStepChange(Math.min(3, activeStep + 1))}
                  disabled={!canGoNext()}
                  className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 group/next ${
                    canGoNext()
                      ? 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white shadow-lg shadow-red-600/25 cursor-pointer'
                      : 'bg-zinc-900 border border-zinc-800 text-zinc-600 cursor-not-allowed'
                  }`}
                >
                  Next
                  <span className="transition-transform duration-200 group-hover/next:translate-x-1">
                    <ArrowRightIcon className="w-4 h-4" />
                  </span>
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 text-center py-5 border-t border-zinc-900/80 text-xs text-zinc-600">
        Made by Cito
      </footer>
    </div>
  );
}
