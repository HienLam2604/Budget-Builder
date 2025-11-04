# Budget Builder

A powerful, Excel-like budget management application built with Angular. Create and manage budgets with dynamic date ranges, automatic calculations, and an intuitive spreadsheet-style interface.

## 📋 Overview

Budget Builder is a web application that allows users to create and manage budgets across custom date ranges. It provides a spreadsheet-like interface with Excel-style keyboard navigation, automatic calculations, and flexible category management.

## ✨ Features

### Core Functionality
- **Dynamic Date Range Selection**: Choose any start and end month to create budgets for custom periods
- **Hierarchical Category Structure**: Organize budgets with parent categories and sub-categories
- **Automatic Calculations**: 
  - Category sub-totals
  - Income and Expense totals
  - Profit/Loss (Income - Expenses)
  - Opening and Closing Balances (carried forward automatically)
- **Excel-like Navigation**:
  - **Enter**: Navigate to next row/sub-category
  - **Tab**: Move to next cell, wraps to next row
  - **Arrow Keys**: Navigate in all directions (Up, Down, Left, Right)
- **Right-Click Context Menu**:
  - Apply value to all months
  - Delete row/sub-category
- **Inline Editing**: Edit category and sub-category labels directly in the table
- **Add/Delete Categories**: Dynamically add parent categories and sub-categories
- **Sticky Category Column**: Category column remains visible when scrolling horizontally

### User Experience
- Auto-focus on first cell when page loads
- Instant recalculation on value changes
- Visual distinction between Income and Expenses sections
- Clean, modern UI built with Tailwind CSS
- Responsive design

## 🛠️ Technologies

- **Angular** 20.3.0 - Frontend framework
- **TypeScript** 5.9.2 - Type-safe programming
- **Tailwind CSS** 4.1.16 - Utility-first CSS framework
- **RxJS** 7.8.0 - Reactive programming
- **Angular Signals** - Reactive state management

## 📦 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher recommended)
- **npm** (v9 or higher) or **yarn**

## 🚀 Getting Started

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd Budget-Builder
```

2. Install dependencies:
```bash
npm install
```

### Development Server

Run the development server:

```bash
npm start
```

Or using Angular CLI:

```bash
ng serve
```

Navigate to `http://localhost:4200/`. The application will automatically reload if you change any source files.

### Build for Production

Build the project for production:

```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory.

## 📖 Usage Guide

### Creating a Budget

1. **Set Date Range**: Use the Start Date and End Date pickers at the top to define your budget period (default: January 2024 - December 2024)

2. **Enter Values**: Click on any cell in the Income or Expenses sections to enter budget values

3. **Navigate**: Use keyboard shortcuts for efficient data entry:
   - **Enter**: Move to next sub-category
   - **Tab**: Move to next month
   - **Arrow Keys**: Navigate between cells

### Managing Categories

- **Add Sub-Category**: Click on the "+ Add a new '[Category Name]' Category" row
- **Add Parent Category**: Click on the "+Add New Parent Category" row at the bottom of Income or Expenses sections
- **Delete Sub-Category**: Right-click on any cell and select "Delete row"
- **Edit Labels**: Click on any category or sub-category label to edit it inline

### Context Menu Actions

Right-click on any budget cell to access:
- **Apply to all**: Copy the current cell's value to all months for that sub-category
- **Delete row**: Remove the sub-category (requires at least one sub-category per parent category)

### Understanding Calculations

- **Sub Totals**: Sum of all sub-categories within a parent category
- **Income/Expense Totals**: Sum of all category sub-totals
- **Profit/Loss**: Income Total - Expense Total (per month)
- **Opening Balance**: 
  - First month: 0
  - Subsequent months: Previous month's Closing Balance
- **Closing Balance**: Opening Balance + Profit/Loss

## 📁 Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── budget-builder/        # Main budget builder component
│   │   └── context-menu/          # Right-click context menu component
│   ├── models/
│   │   └── budget.model.ts        # TypeScript interfaces and types
│   ├── services/
│   │   └── budget-calculator.service.ts  # Calculation logic
│   └── utils/
│       └── constants.ts           # Application constants
├── index.html
├── main.ts
└── styles.scss
```

## 🎯 Key Features Explained

### Default Categories

The application comes pre-loaded with sample categories:

**Income Categories:**
- General Income (Sales, Commission)
- Other Income (Training, Consulting)

**Expense Categories:**
- Operational Expenses (Management Fees, Cloud Hosting)
- Salaries & Wages (Full Time Dev Salaries, Part Time Dev Salaries, Remote Salaries)

You can modify or delete these categories as needed.

## 📝 Code Quality

- Clean, maintainable code structure
- Separation of concerns (services for calculations, components for UI)
- TypeScript interfaces for type safety
- Helper methods to reduce code duplication
- Constants extracted for easy configuration