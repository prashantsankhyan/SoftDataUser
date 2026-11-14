import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CreditNoteHeading } from './credit-note-heading';

const routes: Routes = [
  {
    path:'',component:CreditNoteHeading
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CreditNoteHeadingRoutingModule { }
