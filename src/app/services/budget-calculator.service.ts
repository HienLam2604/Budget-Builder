import { Injectable } from '@angular/core';
import { BudgetMonth, BudgetCategory, BudgetHeader, BudgetSummary } from '../models/budget.model';
import { MONTHS } from '../utils/constants';

@Injectable({
  providedIn: 'root',
})
export class BudgetCalculatorService {
  // Generates an array of months between start and end dates
  generateMonths(startDate: Date, endDate: Date): BudgetMonth[] {
    const months: BudgetMonth[] = [];
    const current = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
    const end = new Date(endDate.getFullYear(), endDate.getMonth(), 1);

    while (current <= end) {
      const monthNames = MONTHS;
      months.push({
        year: current.getFullYear(),
        month: current.getMonth(),
        label: `${monthNames[current.getMonth()]} ${current.getFullYear()}`,
      });
      current.setMonth(current.getMonth() + 1);
    }
    return months;
  }

  // total[month] = sum of all category.subTotal[month]
  calculateHeaderTotal(header: BudgetHeader, monthIndex: number): number {
    return header.categories.reduce((sum, category) => {
      const subTotal = category.subTotal[monthIndex];
      return sum + (subTotal !== null && subTotal !== undefined ? subTotal : 0);
    }, 0);
  }

  // subTotal[month] = sum of all cell.values[month]
  calculateCategorySubTotal(category: BudgetCategory, monthIndex: number): number {
    return category.subCategories.reduce((sum, cell) => {
      const value = cell.values[monthIndex];
      return sum + (value !== null && value !== undefined ? value : 0);
    }, 0);
  }

  // Profit/Loss = Income Total - Expense Total
  calculateProfitLoss(incomeTotal: number, expenseTotal: number): number {
    return incomeTotal - expenseTotal;
  }

  // Updates all category sub-totals for all months
  updateCategorySubTotals(category: BudgetCategory, monthCount: number): void {
    for (let monthIndex = 0; monthIndex < monthCount; monthIndex++) {
      category.subTotal[monthIndex] = this.calculateCategorySubTotal(category, monthIndex);
    }
  }

  updateGroupTotals(header: BudgetHeader, monthCount: number): void {
    // First update all category sub-totals
    header.categories.forEach((category) => {
      this.updateCategorySubTotals(category, monthCount);
    });

    // Then calculate header total
    for (let monthIndex = 0; monthIndex < monthCount; monthIndex++) {
      header.total[monthIndex] = this.calculateHeaderTotal(header, monthIndex);
    }
  }

  updateSummary(
    income: BudgetHeader,
    expenses: BudgetHeader,
    summary: BudgetSummary,
    monthCount: number
  ): void {
    for (let monthIndex = 0; monthIndex < monthCount; monthIndex++) {
      const incomeTotal = income.total[monthIndex] || 0;
      const expenseTotal = expenses.total[monthIndex] || 0;

      // Profit/Loss = Income - Expenses
      summary.profitLoss[monthIndex] = this.calculateProfitLoss(incomeTotal, expenseTotal);

      // Opening Balance: 0 for first month, previous month's closing balance otherwise
      if (monthIndex === 0) {
        summary.openingBalance[monthIndex] = 0;
      } else {
        summary.openingBalance[monthIndex] = summary.closingBalance[monthIndex - 1] || 0;
      }

      // Closing Balance = Opening Balance + Profit/Loss
      const openingBalance = summary.openingBalance[monthIndex] || 0;
      const profitLoss = summary.profitLoss[monthIndex] || 0;
      summary.closingBalance[monthIndex] = openingBalance + profitLoss;
    }
  }
}
