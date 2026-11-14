
import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MaterialModule } from '../../../material.module';
import { AllApiService } from '../../../_core/_service/all-api.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiUrl } from '../../../_core/apiUrl';

@Component({
  selector: 'app-delete-sale',
  imports: [CommonModule, MaterialModule],
  templateUrl: './delete-sale.html',
  styleUrl: './delete-sale.scss',
})
export class DeleteSale {

  id = '';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private http: AllApiService,
    private snackBar: MatSnackBar,
    private dialogRef: MatDialogRef<DeleteSale>
  ) {}

  ngOnInit(): void {
    this.id = this.data;
  }

  deleteRecord() {

    this.http.deleteById(ApiUrl.deleteSaleInvoice, this.id)
      .subscribe({

        next: (res: any) => {

          this.snackBar.open(
            res?.message || 'Sale deleted successfully',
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
            err?.error?.message || 'Failed to delete sale',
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
