import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MaterialModule } from '../../../material.module';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AllApiService } from '../../../_core/_service/all-api.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { ApiUrl } from '../../../_core/apiUrl';

@Component({
  selector: 'app-delete-payment-receipt-heading',
   imports: [CommonModule,MaterialModule],
  templateUrl: './delete-payment-receipt-heading.html',
  styleUrl: './delete-payment-receipt-heading.scss',
})
export class DeletePaymentReceiptHeading {
categoryId ='';
  
  constructor(@Inject(MAT_DIALOG_DATA) public data:any,private http:AllApiService,
  private router:Router,
    private snackBar: MatSnackBar,
   private dialogRef: MatDialogRef<DeletePaymentReceiptHeading>) { }

  ngOnInit(): void {
    this.data;
    
    this.categoryId = this.data
  
   
  }
  

  
  

 deleteRecord() {
  this.http.deleteById(ApiUrl.deletePaymentReceiptHeading, this.categoryId).subscribe({
    next: (res: any) => {
      this.snackBar.open(
        res?.message || '  deleted successfully',
        'Close',
        { duration: 3000 }
      );
      this.doneClose();
    },
    error: (err) => {
      this.snackBar.open(
        err?.error?.message || 'Failed to delete ',
        'Close',
        { duration: 3000 }
      );
      console.error(err);
    }
  });
}



    doneClose(){
    this.closeComponent();
    this.changeLocation();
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
