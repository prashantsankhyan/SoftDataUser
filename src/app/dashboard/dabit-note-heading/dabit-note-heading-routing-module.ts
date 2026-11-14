import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DabitNoteHeading } from './dabit-note-heading';

const routes: Routes = [
  {
    path:'',component:DabitNoteHeading
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DabitNoteHeadingRoutingModule { }
