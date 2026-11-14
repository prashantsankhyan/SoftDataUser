
import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MaterialModule } from '../../../material.module';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AllApiService } from '../../../_core/_service/all-api.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiUrl } from '../../../_core/apiUrl';

@Component({
  selector: 'app-delete-journal-voucher',
  imports: [CommonModule, MaterialModule],
  templateUrl: './delete-journal-voucher.html',
  styleUrl: './delete-journal-voucher.scss',
})
export class DeleteJournalVoucher {

  id = '';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private http: AllApiService,
    private snackBar: MatSnackBar,
    private dialogRef: MatDialogRef<DeleteJournalVoucher>
  ) {}

  ngOnInit(): void {
    this.id = this.data;
  }

  deleteRecord() {

    this.http.deleteById(
      ApiUrl.deleteJournalVoucherById,
      this.id
    ).subscribe({

      next: (res: any) => {

        this.snackBar.open(
          res?.message || 'Voucher deleted successfully',
          'Close',
          { duration: 3000 }
        );

        // Close dialog and return success
        this.dialogRef.close({
          success: true,
          deletedId: this.id
        });

      },

      error: (err) => {

        this.snackBar.open(
          err?.error?.message || 'Failed to delete voucher',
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
