import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AllApiService } from '../../../_core/_service/all-api.service';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiUrl } from '../../../_core/apiUrl';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../material.module';

@Component({
  selector: 'app-delete-credit-note',
  imports: [CommonModule,MaterialModule],
  templateUrl: './delete-credit-note.html',
  styleUrl: './delete-credit-note.scss',
})
export class DeleteCreditNote {
id ='';
  
  constructor(@Inject(MAT_DIALOG_DATA) public data:any,private http:AllApiService,
  private router:Router,
    private snackBar: MatSnackBar,
   private dialogRef: MatDialogRef<DeleteCreditNote>) { }

  ngOnInit(): void {
    this.data;
    
    this.id = this.data
  


   
  
   
  }
  

  
  

deleteRecord() {
  this.http.deleteById(ApiUrl.deleteCraditNote, this.id).subscribe({

    next: (res: any) => {

      this.snackBar.open(
        res?.message || 'Credit note deleted successfully',
        'Close',
        { duration: 3000 }
      );

      this.dialogRef.close({
        success: true,
        deletedId: this.id
      });

    },

    error: (err) => {

      this.snackBar.open(
        err?.error?.message || 'Failed to delete credit note',
        'Close',
        { duration: 3000 }
      );

      console.error(err);
    }

  });
}



    doneClose(){
    this.closeComponent();
   
  }
  
  closeComponent(): void {
    this.dialogRef.close();
  }




  changeLocation() {

    // save current route first
    let currentRoute = this.router.url;
    console.log("rute" , currentRoute)
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
    this.router.navigate([currentRoute]); // navigate to same route
    }); 
  }


  


  onNoClick(): void {
    this.dialogRef.close();
   
  }
}
