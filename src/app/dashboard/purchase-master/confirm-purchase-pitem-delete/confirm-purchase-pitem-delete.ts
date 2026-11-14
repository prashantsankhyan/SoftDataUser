import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MaterialModule } from '../../../material.module';

@Component({
  selector: 'app-confirm-purchase-pitem-delete',
  imports: [CommonModule,MaterialModule],
  templateUrl: './confirm-purchase-pitem-delete.html',
  styleUrl: './confirm-purchase-pitem-delete.scss',
})
export class ConfirmPurchasePItemDelete {
  constructor(
    private dialogRef: MatDialogRef<ConfirmPurchasePItemDelete>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  onConfirm() {
    this.dialogRef.close(true);
  }

  onCancel() {
    this.dialogRef.close(false);
  }

}
