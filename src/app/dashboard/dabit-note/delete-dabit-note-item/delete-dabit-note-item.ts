import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MaterialModule } from '../../../material.module';

@Component({
  selector: 'app-delete-dabit-note-item',
  imports: [CommonModule,MaterialModule],
  templateUrl: './delete-dabit-note-item.html',
  styleUrl: './delete-dabit-note-item.scss',
})
export class DeleteDabitNoteItem {
 constructor(
    private dialogRef: MatDialogRef<DeleteDabitNoteItem>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  onConfirm() {
    this.dialogRef.close(true);
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
