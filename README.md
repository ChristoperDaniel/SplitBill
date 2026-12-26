# Split Bill

A modern, client-side web application for splitting group expenses fairly and generating clean PDF summaries. Built with a 4-step guided workflow, persistent browser storage, and an interactive dark-themed interface.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-5-443E38?style=flat-square)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-0055FF?style=flat-square&logo=framer&logoColor=white)
![jsPDF](https://img.shields.io/badge/jsPDF-4-DC2626?style=flat-square)

---

## Overview

**Split Bill** removes the friction of calculating shared dining or trip expenses. Instead of relying on error-prone receipt OCR, you enter items, participants, and shared allocations manually in a structured four-step flow, then export an itemized PDF report ready to share with your group.

All calculations and data storage happen 100% locally in your browser—no backend, account, or database required.

---

## Features

- **4-Step Guided Workflow**
  1. **Items** — Add, edit, and remove items with quantity, unit price, and live line-total previews.
  2. **People** — Manage participants with auto-generated initials avatars and inline name editing.
  3. **Allocation** — Interactive matrix to assign items to specific people, split equally with one click, and track allocation progress.
  4. **Summary** — Configure tax and service charge percentages (with quick presets), view a visual bill share distribution bar, inspect per-person breakdowns, and export to PDF.
- **PDF Export** — Generates a formatted PDF report containing the bill title, full itemized table, per-person breakdown, tax/service fees, and grand total via `jsPDF`.
- **Automatic Local Persistence** — State is automatically saved to `localStorage` (`split-bill-storage`) using Zustand's `persist` middleware, with a two-step **Clear Data** control in the header.
- **Responsive Dark UI** — Glassmorphic surfaces, ambient background effects, and smooth spring transitions powered by Tailwind CSS v4 and Framer Motion.
- **IDR Currency Formatting** — Uses Indonesian Rupiah (`id-ID`) formatting across tables, summaries, and exported PDFs.

---

## Tech Stack

| Category | Technology |
| --- | --- |
| Framework | React 19 + Vite 8 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| State Management | Zustand v5 (`persist` middleware) |
| Animations | Framer Motion |
| PDF Generation | jsPDF |
| Linting | Oxlint |

---

## Getting Started

### Prerequisites

- Node.js `>= 18`
- npm `>= 9`

### Installation

```bash
# Clone the repository
git clone https://github.com/ChristoperDaniel/SplitBill.git
cd "Split Bill"

# Install dependencies
npm install

# Start the development server
npm run dev
```

The application will be available at `http://localhost:5173`.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server with HMR |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint across the codebase |

---

## Project Structure

```text
├── index.html                 # App entry HTML & Plus Jakarta Sans font
├── package.json               # Dependencies and scripts
├── vite.config.js             # Vite + React + Tailwind v4 configuration
└── src/
    ├── main.jsx               # React root mount
    ├── index.css              # Tailwind v4 theme, glassmorphism & keyframes
    ├── App.jsx                # Main layout, stepper navigation & PDF trigger
    ├── store/
    │   ├── nanoid.js          # Lightweight unique ID generator
    │   └── useBillStore.js    # Zustand store with localStorage persistence
    ├── utils/
    │   └── generatePdf.js     # jsPDF report generator
    └── components/
        ├── Icons.jsx          # Custom SVG icon components
        ├── ItemForm.jsx       # Step 1: Item entry & management table
        ├── PeopleForm.jsx     # Step 2: Participant management & avatars
        ├── AllocationTable.jsx# Step 3: Item-to-person allocation matrix
        └── BillSummary.jsx    # Step 4: Tax/service, distribution bar & totals
```

---

## Deployment

Because **Split Bill** is a static client-side SPA, it can be deployed directly to **Vercel**, **Netlify**, or **GitHub Pages** with zero server configuration:

- **Build Command:** `npm run build`
- **Output Directory:** `dist`

---

## Author

Made by **Cito**
