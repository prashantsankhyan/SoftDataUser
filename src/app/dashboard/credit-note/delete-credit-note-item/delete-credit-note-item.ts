import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MaterialModule } from '../../../material.module';

@Component({
  selector: 'app-delete-credit-note-item',
  imports: [CommonModule,MaterialModule],
  templateUrl: './delete-credit-note-item.html',
  styleUrl: './delete-credit-note-item.scss',
})
export class DeleteCreditNoteItem {
 constructor(
    private dialogRef: MatDialogRef<DeleteCreditNoteItem>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  onConfirm() {
    this.dialogRef.close(true);
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
