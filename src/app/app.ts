import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BudgetBuilderComponent } from './components/budget-builder/budget-builder.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, BudgetBuilderComponent], // Direct imports in standalone component
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
