
import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MaterialModule } from '../../../material.module';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AllApiService } from '../../../_core/_service/all-api.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiUrl } from '../../../_core/apiUrl';

@Component({
  selector: 'app-delete-dabit-note',
  imports: [CommonModule, MaterialModule],
  templateUrl: './delete-dabit-note.html',
  styleUrl: './delete-dabit-note.scss',
})
export class DeleteDabitNote {

  id = '';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private http: AllApiService,
    private snackBar: MatSnackBar,
    private dialogRef: MatDialogRef<DeleteDabitNote>
  ) {}

  ngOnInit(): void {
    this.id = this.data;
  }

  deleteRecord() {

    this.http.deleteById(ApiUrl.deleteDabitNoteById, this.id)
      .subscribe({

        next: (res: any) => {

          this.snackBar.open(
            res?.message || 'Debit note deleted successfully',
            'Close',
            { duration: 3000 }
          );

          // Close dialog and send success response
          this.dialogRef.close({
            success: true,
            deletedId: this.id
          });

        },

        error: (err) => {

          this.snackBar.open(
            err?.error?.message || 'Failed to delete debit note',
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
