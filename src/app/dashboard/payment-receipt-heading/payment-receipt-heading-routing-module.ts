import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PaymentReceiptHeading } from './payment-receipt-heading';

const routes: Routes = [
  {
    path:'',component:PaymentReceiptHeading
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PaymentReceiptHeadingRoutingModule { }
