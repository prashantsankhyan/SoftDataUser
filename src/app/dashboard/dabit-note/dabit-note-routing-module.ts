import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DabitNote } from './dabit-note';

const routes: Routes = [
  {
    path:'',component:DabitNote
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DabitNoteRoutingModule { }
