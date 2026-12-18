import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AccountNameLedger } from './account-name-ledger';
import { LedgerFull } from './ledger-full/ledger-full';
import { NormalLedger } from './normal-ledger/normal-ledger';
import { AllLager } from './all-lager/all-lager';

const routes: Routes = [
  {
    path:'',redirectTo:'normal',pathMatch:'full'

  },
  {
    path:'',component:AccountNameLedger,children:[
      {
        path:'allInfo',component:LedgerFull
      },
      {
        path:'normal',component:NormalLedger
      },
      {
        path:'normalAllAndItem',component:AllLager
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AccountNameLedgerRoutingModule { }
