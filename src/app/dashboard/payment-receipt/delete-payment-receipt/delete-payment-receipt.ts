
import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MaterialModule } from '../../../material.module';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AllApiService } from '../../../_core/_service/all-api.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiUrl } from '../../../_core/apiUrl';

@Component({
  selector: 'app-delete-payment-receipt',
  imports: [CommonModule, MaterialModule],
  templateUrl: './delete-payment-receipt.html',
  styleUrl: './delete-payment-receipt.scss',
})
export class DeletePaymentReceipt {

  id = '';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private http: AllApiService,
    private snackBar: MatSnackBar,
    private dialogRef: MatDialogRef<DeletePaymentReceipt>
  ) {}

  ngOnInit(): void {
    this.id = this.data;
  }

  deleteRecord() {

    this.http.deleteById(ApiUrl.deletePayment, this.id)
      .subscribe({

        next: (res: any) => {

          this.snackBar.open(
            res?.message || 'Payment receipt deleted successfully',
            'Close',
            { duration: 3000 }
          );

          // Close dialog and return success response
          this.dialogRef.close({
            success: true,
            deletedId: this.id
          });

        },

        error: (err) => {

          this.snackBar.open(
            err?.error?.message || 'Failed to delete payment receipt',
            'Close',
            { duration: 3000 }
          );

          console.error(err);
        }

      });
  }

  onNoClick(): void {
    this.dialogRef.close({ success: false });
  }
}
