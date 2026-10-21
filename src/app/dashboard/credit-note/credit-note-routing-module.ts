import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CreditNote } from './credit-note';

const routes: Routes = [
  {
    path:'',component:CreditNote
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CreditNoteRoutingModule { }
