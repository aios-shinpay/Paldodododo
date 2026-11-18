# Paldododo 💰

A clean, responsive money budgeting website to record, organize and monitor daily spending.
Built with React, Vite, plain CSS, React Hooks and localStorage.

## Features
- Add and delete expenses (with delete confirmation)
- Form validation (no empty fields, no negative or zero amounts, no future dates)
- Category filter, search by name, sort by newest/oldest
- Auto-updating summary: total, transaction count, average, highest expense
- Spending breakdown per category
- Expenses saved in localStorage
- Philippine Peso (₱) formatting
- Filipino greeting based on time of day
- Responsive: desktop, tablet, mobile

## Requirements
- Node.js 18 or newer

## Installation
```bash
npm install
npm run dev
```
Open the link shown in the terminal (usually http://localhost:5173).

## Build for production
```bash
npm run build
npm run preview
```

## Project structure
```
src/
├── components/   Reusable UI pieces (Sidebar, Header, ExpenseForm, ...)
├── styles/       global.css (base) and dashboard.css (layout)
├── utils/        helpers.js (currency, dates, categories)
├── App.jsx       Main state and logic
└── main.jsx      Entry point
``