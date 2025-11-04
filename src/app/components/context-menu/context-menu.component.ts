import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContextMenu } from '../../models/budget.model';

@Component({
  selector: 'app-context-menu',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './context-menu.component.html',
  styleUrl: './context-menu.component.scss',
})
export class ContextMenuComponent {
  menu = input<ContextMenu | null>(null);
  applyToAll = output<void>();
  deleteRow = output<void>();
  close = output<void>();

  onApplyToAll(): void {
    this.applyToAll.emit();
    this.close.emit();
  }

  onDeleteRow(): void {
    this.deleteRow.emit();
    this.close.emit();
  }

  onClose(): void {
    this.close.emit();
  }
}

