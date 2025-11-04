import { Component, computed, signal, AfterViewInit, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  BudgetMonth,
  BudgetHeader,
  BudgetCategory,
  BudgetCell,
  BudgetSummary,
  FlatRow,
  SelectedCell,
  ContextMenu,
} from '../../models/budget.model';
import { ContextMenuComponent } from '../context-menu/context-menu.component';
import {
  DEFAULT_DATE_RANGE,
  DEFAULT_MONTH_COUNT,
  DEFAULT_DELAY,
  DEFAULT_NEW_CATEGORY_LABEL,
  DEFAULT_NEW_SUB_CATEGORY_LABEL,
} from '../../utils/constants';
import { BudgetCalculatorService } from '../../services/budget-calculator.service';

@Component({
  selector: 'app-budget-builder',
  standalone: true,
  imports: [CommonModule, FormsModule, ContextMenuComponent],
  templateUrl: './budget-builder.component.html',
  styleUrl: './budget-builder.component.scss',
})
export class BudgetBuilderComponent implements OnInit, AfterViewInit {
  // Date range
  // Default to January – December 2024.
  startDate = signal(DEFAULT_DATE_RANGE.startDate);
  endDate = signal(DEFAULT_DATE_RANGE.endDate);

  // Months between start and end dates
  months = signal<BudgetMonth[]>([]);

  // Income header (Parent Category)
  income = signal<BudgetHeader>(this.createEmptyHeader('Income'));

  // Expenses header (Parent Category)
  expenses = signal<BudgetHeader>(this.createEmptyHeader('Expenses'));

  // Summary calculations: Profit/Loss, Opening Balance, Closing Balance
  summary = signal<BudgetSummary>(this.createEmptySummary());

  // Selected cell for keyboard navigation
  selectedCell = signal<SelectedCell | null>(null);

  // Context menu for right-click actions
  contextMenu = signal<ContextMenu | null>(null);

  constructor(private budgetCalculatorService: BudgetCalculatorService) {}

  ngOnInit(): void {
    // Initialize months and default categories
    this.initializeMonths();
    this.initializeDefaultCategories();
    this.updateCalculations();
  }

  // After view is initialized
  ngAfterViewInit(): void {
    setTimeout(() => {
      this.focusFirstCell();
    }, DEFAULT_DELAY);
  }

  // MOCK DATA
  initializeDefaultCategories(): void {
    const monthCount = this.months().length;

    // Income categories
    const incomeCategories: BudgetCategory[] = [
      {
        id: 'income-cat-1',
        label: 'General Income',
        subCategories: [
          { id: 'income-sub-1-1', label: 'Sales', values: Array(monthCount).fill(null) },
          { id: 'income-sub-1-2', label: 'Commission', values: Array(monthCount).fill(null) },
        ],
        subTotal: Array(monthCount).fill(null),
      },
      {
        id: 'income-cat-2',
        label: 'Other Income',
        subCategories: [
          { id: 'income-sub-2-1', label: 'Training', values: Array(monthCount).fill(null) },
          { id: 'income-sub-2-2', label: 'Consulting', values: Array(monthCount).fill(null) },
        ],
        subTotal: Array(monthCount).fill(null),
      },
    ];

    // Expense categories
    const expenseCategories: BudgetCategory[] = [
      {
        id: 'expense-cat-1',
        label: 'Operational Expenses',
        subCategories: [
          { id: 'expense-sub-1-1', label: 'Management Fees', values: Array(monthCount).fill(null) },
          { id: 'expense-sub-1-2', label: 'Cloud Hosting', values: Array(monthCount).fill(null) },
        ],
        subTotal: Array(monthCount).fill(null),
      },
      {
        id: 'expense-cat-2',
        label: 'Salaries & Wages',
        subCategories: [
          {
            id: 'expense-sub-2-1',
            label: 'Full Time Dev Salaries',
            values: Array(monthCount).fill(null),
          },
          {
            id: 'expense-sub-2-2',
            label: 'Part Time Dev Salaries',
            values: Array(monthCount).fill(null),
          },
          { id: 'expense-sub-2-3', label: 'Remote Salaries', values: Array(monthCount).fill(null) },
        ],
        subTotal: Array(monthCount).fill(null),
      },
    ];

    this.income.set({
      id: 'income',
      label: 'Income',
      categories: incomeCategories,
      total: Array(monthCount).fill(null),
    });

    this.expenses.set({
      id: 'expenses',
      label: 'Expenses',
      categories: expenseCategories,
      total: Array(monthCount).fill(null),
    });

    const summary = this.createEmptySummary();
    summary.openingBalance[0] = 0; // Opening balance for the first month is 0
    this.summary.set(summary);

    this.updateCalculations();
  }

  // Generates the months array based on start and end dates
  initializeMonths(): void {
    this.months.set(this.budgetCalculatorService.generateMonths(this.startDate(), this.endDate()));
    this.resizeDataForMonths();
  }

  // Creates an empty header (Income or Expenses - Parent Category)
  createEmptyHeader(label: 'Income' | 'Expenses'): BudgetHeader {
    const monthCount = this.months().length || DEFAULT_MONTH_COUNT;
    return {
      id: label.toLowerCase(),
      label,
      categories: [],
      total: Array(monthCount).fill(null),
    };
  }

  createEmptySummary(): BudgetSummary {
    const monthCount = this.months().length || DEFAULT_MONTH_COUNT;
    return {
      profitLoss: Array(monthCount).fill(null),
      openingBalance: Array(monthCount).fill(null),
      closingBalance: Array(monthCount).fill(null),
    };
  }

  /**
   Resizes an array to a new length
   If shorter: truncates array
   If longer: extends with null values
   If same: returns original array (no mutation)
   */
  resizeArray<T>(arr: T[], newLength: number): T[] {
    if (arr.length === newLength) return arr;
    if (arr.length < newLength) {
      return [...arr, ...(Array(newLength - arr.length).fill(null) as T[])];
    }
    return arr.slice(0, newLength);
  }

  /**
   * Resizes all data arrays when the date range changes
   * If months increase: adds null values to arrays
   * If months decrease: truncates arrays
   */
  resizeDataForMonths(): void {
    const monthCount = this.months().length;

    // Resize income header
    const incomeHeader = this.income();
    this.resizeHeaderForMonths(incomeHeader, monthCount);

    // Resize expenses header
    const expensesHeader = this.expenses();
    this.resizeHeaderForMonths(expensesHeader, monthCount);

    // Resize summary
    const summary = this.summary();
    summary.profitLoss = this.resizeArray(summary.profitLoss, monthCount);
    summary.openingBalance = this.resizeArray(summary.openingBalance, monthCount);
    summary.closingBalance = this.resizeArray(summary.closingBalance, monthCount);

    if (summary.openingBalance[0] === null) {
      summary.openingBalance[0] = 0;
    }
  }

  // Updates all calculations for the income, expenses, and summary
  updateCalculations(): void {
    const monthCount = this.months().length;
    const incomeHeader = this.income();
    const expensesHeader = this.expenses();
    const summary = this.summary();

    // Update income calculations
    this.budgetCalculatorService.updateGroupTotals(incomeHeader, monthCount);
    this.income.set({ ...incomeHeader }); // Spread to trigger change detection

    // Update expense calculations
    this.budgetCalculatorService.updateGroupTotals(expensesHeader, monthCount);
    this.expenses.set({ ...expensesHeader });

    // Update summary (Profit/Loss, Opening/Closing Balance)
    this.budgetCalculatorService.updateSummary(incomeHeader, expensesHeader, summary, monthCount);
    this.summary.set({ ...summary });
  }

  onDateRangeChange(): void {
    this.initializeMonths();
    this.resizeDataForMonths();
    this.updateCalculations();
  }

  // Auto-focuses the first editable cell when page loads
  focusFirstCell(): void {
    setTimeout(() => {
      const firstInput = document.querySelector('[data-first-cell="true"]') as HTMLInputElement;
      if (firstInput) {
        firstInput.focus();
        firstInput.select();
      }
    }, DEFAULT_DELAY);
  }

  // Handles value changes in input cells
  // Updates the signal and triggers recalculation
  onCellValueChange(
    categoryId: string,
    subCategoryId: string,
    monthIndex: number,
    isIncome: boolean,
    value: number | null
  ): void {
    const header = this.getHeader(isIncome);
    const category = this.findCategory(header, categoryId);

    if (category) {
      const cell = this.findCell(category, subCategoryId);
      if (cell) {
        cell.values[monthIndex] = value === null ? null : Number(value) || 0;
        this.updateHeaderSignal(header, isIncome);
        this.updateCalculations();
      }
    }
  }

  onCellKeyDown(
    event: KeyboardEvent,
    categoryId: string,
    subCategoryId: string,
    monthIndex: number,
    isIncome: boolean
  ): void {
    const header = this.getHeader(isIncome);
    const category = this.findCategory(header, categoryId);
    if (!category) return;

    const cellIndex = category.subCategories.findIndex(
      (cell: BudgetCell) => cell.id === subCategoryId
    );
    const monthCount = this.months().length;

    console.log('event.key', event.key);
    switch (event.key) {
      // Move to next sub-category (same category, or next category)
      case 'Enter':
        event.preventDefault();
        if (cellIndex < category.subCategories.length - 1) {
          this.focusCell(
            categoryId,
            category.subCategories[cellIndex + 1].id,
            monthIndex,
            isIncome
          );
        } else {
          const categoryIndex = header.categories.findIndex(
            (c: BudgetCategory) => c.id === categoryId
          );
          if (categoryIndex < header.categories.length - 1) {
            const nextCategory = header.categories[categoryIndex + 1];
            if (nextCategory.subCategories.length > 0) {
              this.focusCell(
                nextCategory.id,
                nextCategory.subCategories[0].id,
                monthIndex,
                isIncome
              );
            }
          }
        }
        break;
      case 'Tab':
        if (!event.shiftKey) {
          if (monthIndex < monthCount - 1) {
            event.preventDefault();
            this.focusCell(categoryId, subCategoryId, monthIndex + 1, isIncome);
          } else if (cellIndex < category.subCategories.length - 1) {
            event.preventDefault();
            this.focusCell(categoryId, category.subCategories[cellIndex + 1].id, 0, isIncome);
          }
        }
        break;
      case 'ArrowRight':
        event.preventDefault();
        if (monthIndex < monthCount - 1) {
          this.focusCell(categoryId, subCategoryId, monthIndex + 1, isIncome);
        }
        break;
      case 'ArrowLeft':
        event.preventDefault();
        if (monthIndex > 0) {
          this.focusCell(categoryId, subCategoryId, monthIndex - 1, isIncome);
        }
        break;
      case 'ArrowDown':
        event.preventDefault();
        if (cellIndex < category.subCategories.length - 1) {
          this.focusCell(
            categoryId,
            category.subCategories[cellIndex + 1].id,
            monthIndex,
            isIncome
          );
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (cellIndex > 0) {
          this.focusCell(
            categoryId,
            category.subCategories[cellIndex - 1].id,
            monthIndex,
            isIncome
          );
        }
        break;
    }
  }

  focusCell(
    categoryId: string,
    subCategoryId: string,
    monthIndex: number,
    isIncome: boolean
  ): void {
    setTimeout(() => {
      const input = document.querySelector(
        `[data-category-id="${categoryId}"][data-sub-category-id="${subCategoryId}"][data-month-index="${monthIndex}"][data-is-income="${isIncome}"]`
      ) as HTMLInputElement;
      if (input) {
        input.focus();
        input.select();
      }
    }, DEFAULT_DELAY);
  }

  onCellRightClick(
    event: MouseEvent,
    categoryId: string,
    subCategoryId: string,
    monthIndex: number,
    isIncome: boolean
  ): void {
    event.preventDefault();
    this.contextMenu.set({
      x: event.clientX,
      y: event.clientY,
      categoryId,
      subCategoryId,
      monthIndex,
      isIncome,
    });
  }

  onContextMenuApplyToAll(): void {
    const menu = this.contextMenu();
    if (!menu) return;

    const header = this.getHeader(menu.isIncome);
    const category = this.findCategory(header, menu.categoryId);

    if (category) {
      const cell = this.findCell(category, menu.subCategoryId);
      if (cell) {
        const value = cell.values[menu.monthIndex];
        cell.values = cell.values.map(() => value);
        this.updateHeaderSignal(header, menu.isIncome);
        this.updateCalculations();
      }
    }

    this.contextMenu.set(null);
  }

  // Handles delete row action from context menu
  onContextMenuDeleteRow(): void {
    const menu = this.contextMenu();
    if (!menu) return;
    this.deleteSubCategory(menu.categoryId, menu.subCategoryId, menu.isIncome);
    this.contextMenu.set(null);
  }

  onContextMenuClose(): void {
    this.contextMenu.set(null);
  }

  addNewSubCategory(categoryId: string, isIncome: boolean): void {
    const header = this.getHeader(isIncome);
    const category = this.findCategory(header, categoryId);

    if (category) {
      const monthCount = this.months().length;
      const newCell: BudgetCell = {
        id: `sub-category-${Date.now()}`,
        label: DEFAULT_NEW_SUB_CATEGORY_LABEL,
        values: Array(monthCount).fill(null),
      };

      category.subCategories.push(newCell);
      this.updateHeaderSignal(header, isIncome);

      setTimeout(() => {
        this.focusCell(categoryId, newCell.id, 0, isIncome);
      }, DEFAULT_DELAY);
    }
  }

  // Adds a new parent category (with one default sub-category)
  addNewCategory(isIncome: boolean): void {
    const header = this.getHeader(isIncome);
    const monthCount = this.months().length;

    const newCategory: BudgetCategory = {
      id: `category-${Date.now()}`,
      label: DEFAULT_NEW_CATEGORY_LABEL,
      subCategories: [
        {
          id: `sub-category-${Date.now()}`,
          label: DEFAULT_NEW_SUB_CATEGORY_LABEL,
          values: Array(monthCount).fill(null),
        },
      ],
      subTotal: Array(monthCount).fill(null),
    };

    header.categories.push(newCategory);
    this.updateHeaderSignal(header, isIncome);

    setTimeout(() => {
      this.focusCell(newCategory.id, newCategory.subCategories[0].id, 0, isIncome);
    }, DEFAULT_DELAY);
  }

  deleteSubCategory(categoryId: string, subCategoryId: string, isIncome: boolean): void {
    const header = this.getHeader(isIncome);
    const category = this.findCategory(header, categoryId);

    if (category && category.subCategories.length > 1) {
      category.subCategories = category.subCategories.filter(
        (cell: BudgetCell) => cell.id !== subCategoryId
      );
      this.updateHeaderSignal(header, isIncome);
      this.updateCalculations();
    }
  }

  onCategoryLabelEdit(categoryId: string, isIncome: boolean, newLabel: string): void {
    const header = this.getHeader(isIncome);
    const category = this.findCategory(header, categoryId);

    if (category) {
      category.label = newLabel;
      this.updateHeaderSignal(header, isIncome);
    }
  }

  onSubCategoryLabelEdit(
    categoryId: string,
    subCategoryId: string,
    isIncome: boolean,
    newLabel: string
  ): void {
    const header = this.getHeader(isIncome);
    const category = this.findCategory(header, categoryId);

    if (category) {
      const cell = this.findCell(category, subCategoryId);
      if (cell) {
        cell.label = newLabel;
        this.updateHeaderSignal(header, isIncome);
      }
    }
  }

  onStartDateChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target.value) {
      this.startDate.set(new Date(target.value + '-01'));
      
      // Ensure end date is not before start date
      if (this.endDate() < this.startDate()) {
        this.endDate.set(this.startDate());
      }
      
      this.onDateRangeChange();
    }
  }

  onEndDateChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target.value) {
      this.endDate.set(new Date(target.value + '-01'));
      
      // Ensure end date is not before start date
      if (this.endDate() < this.startDate()) {
        this.startDate.set(this.endDate());
      }
      
      this.onDateRangeChange();
    }
  }

  getStartDateValue(): string {
    const date = this.startDate();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }

  getEndDateValue(): string {
    const date = this.endDate();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }

  flatRows = computed(() => {
    const rows: FlatRow[] = [];
    const incomeHeader = this.income();
    const expensesHeader = this.expenses();
    const summary = this.summary();

    // Generate Income section rows
    this.buildHeaderRows(rows, incomeHeader, true);

    // Generate Expenses section rows
    this.buildHeaderRows(rows, expensesHeader, false);

    // Add Summary rows (Profit/Loss, Opening/Closing Balance)
    this.buildSummaryRows(rows, summary);
    console.log('rows', rows);
    return rows;
  });

  private buildHeaderRows(rows: FlatRow[], header: BudgetHeader, isIncome: boolean): void {
    // Add section header
    // "Income" or "Expenses"
    rows.push({
      type: 'header',
      label: header.label,
      values: [],
      isIncome,
    });

    // For each category, add: category, sub-categories, add button, and subtotal
    header.categories.forEach((category: BudgetCategory) => {
      // Category row
      rows.push({
        type: 'category',
        label: category.label,
        categoryId: category.id,
        values: [],
        isIncome,
      });

      // Cell values
      category.subCategories.forEach((cell: BudgetCell) => {
        rows.push({
          type: 'sub-category',
          label: cell.label,
          categoryId: category.id,
          subCategoryId: cell.id,
          values: cell.values,
          isIncome,
        });
      });

      // Add new sub-category
      rows.push({
        type: 'add-category',
        label: `+ Add a new '${category.label}' Category`,
        categoryId: category.id,
        values: [],
        isIncome,
      });

      // Category subtotal
      rows.push({
        type: 'subtotal',
        label: 'Sub Totals',
        categoryId: category.id,
        values: category.subTotal,
        isIncome,
      });
    });

    // Add parent category
    rows.push({
      type: 'add-parent',
      label: '+Add New Parent Category',
      values: [],
      isIncome,
    });

    // Add section total
    // "Income Total" or "Expenses Total"
    rows.push({
      type: 'total',
      label: `${header.label} Total`,
      values: header.total,
      isIncome,
    });
  }

  // Builds summary rows
  //"Profit / Loss", "Opening Balance", "Closing Balance"
  private buildSummaryRows(rows: FlatRow[], summary: BudgetSummary): void {
    rows.push(
      {
        type: 'profit-loss',
        label: 'Profit / Loss',
        values: summary.profitLoss,
        isIncome: false,
      },
      {
        type: 'opening-balance',
        label: 'Opening Balance',
        values: summary.openingBalance,
        isIncome: false,
      },
      {
        type: 'closing-balance',
        label: 'Closing Balance',
        values: summary.closingBalance,
        isIncome: false,
      }
    );
  }

  // Helper: Get header by type (Income or Expenses)
  private getHeader(isIncome: boolean): BudgetHeader {
    return isIncome ? this.income() : this.expenses();
  }

  // Helper: Find category by ID in a header
  private findCategory(header: BudgetHeader, categoryId: string): BudgetCategory | undefined {
    return header.categories.find((c: BudgetCategory) => c.id === categoryId);
  }

  // Helper: Find cell by ID in a category
  private findCell(category: BudgetCategory, subCategoryId: string): BudgetCell | undefined {
    return category.subCategories.find((cell: BudgetCell) => cell.id === subCategoryId);
  }

  // Helper: Update header signal (Income or Expenses)
  private updateHeaderSignal(header: BudgetHeader, isIncome: boolean): void {
    if (isIncome) {
      this.income.set({ ...header });
    } else {
      this.expenses.set({ ...header });
    }
  }

  // Helper: Resize header data for months
  private resizeHeaderForMonths(header: BudgetHeader, monthCount: number): void {
    header.total = this.resizeArray(header.total, monthCount);
    header.categories.forEach((category: BudgetCategory) => {
      category.subTotal = this.resizeArray(category.subTotal, monthCount);
      category.subCategories.forEach((cell: BudgetCell) => {
        cell.values = this.resizeArray(cell.values, monthCount);
      });
    });
  }

  getCellClass(row: { type: string }, isHeaderCell: boolean = false): string {
    // Base classes differ for header vs data cells
    const baseClass = isHeaderCell
      ? 'border border-gray-300 px-3 py-1 text-left min-w-[200px] whitespace-nowrap'
      : 'border border-gray-300 px-2 py-1 text-right focus:outline-none focus:ring-2 focus:ring-blue-500';

    switch (row.type) {
      case 'header':
        return isHeaderCell ? baseClass + ' font-bold bg-blue-100' : baseClass + ' bg-white';
      case 'category':
        return baseClass + ' font-semibold bg-gray-100';
      case 'sub-category':
        return isHeaderCell ? baseClass + ' pl-4 bg-white' : baseClass + ' bg-white';
      case 'subtotal':
      case 'total':
        return baseClass + ' font-semibold bg-gray-400';
      case 'profit-loss':
      case 'opening-balance':
      case 'closing-balance':
        return isHeaderCell ? baseClass + ' font-semibold bg-blue-400' : baseClass + ' bg-white';
      case 'add-category':
      case 'add-parent':
        return isHeaderCell
          ? baseClass + ' italic text-gray-500 bg-gray-50 cursor-pointer'
          : baseClass + ' bg-white';
      default:
        return baseClass + ' bg-white';
    }
  }
}
