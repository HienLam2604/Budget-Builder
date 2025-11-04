export interface BudgetMonth {
  year: number;
  month: number;
  label: string;
}

export interface BudgetCell {
  id: string;
  label: string;
  values: (number | null)[];
}

export interface BudgetCategory {
  id: string;
  label: string;
  subCategories: BudgetCell[];
  subTotal: (number | null)[];
}

// Income or Expenses header
export interface BudgetHeader {
  id: string;
  label: 'Income' | 'Expenses';
  categories: BudgetCategory[];
  total: (number | null)[];
}

export interface BudgetSummary {
  profitLoss: (number | null)[]; // Income Total - Expense Total (per month)
  openingBalance: (number | null)[]; // Previous month's closing balance (0 for first month)
  closingBalance: (number | null)[]; // Opening Balance + Profit/Loss (per month)
}

export interface BudgetData {
  months: BudgetMonth[];
  income: BudgetHeader;
  expenses: BudgetHeader;
  summary: BudgetSummary;
}

export interface FlatRow {
  type:
    | 'header'
    | 'category'
    | 'sub-category'
    | 'subtotal'
    | 'total'
    | 'profit-loss'
    | 'opening-balance'
    | 'closing-balance'
    | 'add-category'
    | 'add-parent';
  label: string;
  categoryId?: string;
  subCategoryId?: string;
  values: (number | null)[];
  isIncome: boolean;
}

export interface SelectedCell {
  categoryId: string;
  subCategoryId: string;
  monthIndex: number;
  isIncome: boolean;
}

export interface ContextMenu {
  x: number;
  y: number;
  categoryId: string;
  subCategoryId: string;
  monthIndex: number;
  isIncome: boolean;
}
