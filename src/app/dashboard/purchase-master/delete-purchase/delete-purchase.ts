
import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MaterialModule } from '../../../material.module';
import { AllApiService } from '../../../_core/_service/all-api.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiUrl } from '../../../_core/apiUrl';

@Component({
  selector: 'app-delete-purchase',
  imports: [CommonModule, MaterialModule],
  templateUrl: './delete-purchase.html',
  styleUrl: './delete-purchase.scss',
})
export class DeletePurchase {

  id = '';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private http: AllApiService,
    private snackBar: MatSnackBar,
    private dialogRef: MatDialogRef<DeletePurchase>
  ) {}

  ngOnInit(): void {
    this.id = this.data;
  }

  deleteRecord() {

    this.http.deleteById(ApiUrl.deletePurchase, this.id)
      .subscribe({

        next: (res: any) => {

          this.snackBar.open(
            res?.message || 'Purchase deleted successfully',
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
            err?.error?.message || 'Failed to delete purchase',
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
