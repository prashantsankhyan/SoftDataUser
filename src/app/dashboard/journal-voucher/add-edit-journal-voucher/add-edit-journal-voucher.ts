import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, ElementRef, HostListener, Inject, NgZone, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { MaterialModule } from '../../../material.module';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormArray, FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { MatSelect } from '@angular/material/select';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { AllApiService } from '../../../_core/_service/all-api.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiUrl } from '../../../_core/apiUrl';
import { AddEditNarration } from '../../narration/add-edit-narration/add-edit-narration';
import { AddEditAccount } from '../../account-master/add-edit-account/add-edit-account';


@Component({
  selector: 'app-add-edit-journal-voucher',
   imports: [CommonModule,MaterialModule,RouterModule,ReactiveFormsModule,FormsModule,
    NgxMatSelectSearchModule
  ],
  templateUrl: './add-edit-journal-voucher.html',
  styleUrl: './add-edit-journal-voucher.scss',
})
export class AddEditJournalVoucher {
 isSaving = false;
@HostListener('keydown', ['$event'])
onKeyDown(event: KeyboardEvent): void {

  if (this.isSaving) {
    event.preventDefault();
    return;
  }

  const target = event.target as HTMLElement;

  // Don't interfere with open Material dropdown
  if (document.querySelector('.cdk-overlay-pane .mat-mdc-select-panel')) {
    return;
  }

  const form = target.closest('form');
  if (!form) return;

  // ==================================
  // ARROW LEFT / RIGHT NAVIGATION
  // ==================================
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {

    // Normal cursor movement inside text fields
    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement
    ) {

      if (
        event.key === 'ArrowLeft' &&
        target.selectionStart !== null &&
        target.selectionStart > 0
      ) {
        return;
      }

      if (
        event.key === 'ArrowRight' &&
        target.selectionEnd !== null &&
        target.selectionEnd < target.value.length
      ) {
        return;
      }
    }

    event.preventDefault();
    event.stopPropagation();

    // Find FormArray row
    const row = target.closest('[formArrayName="details"] [formGroupName]');

    // Special navigation inside FormArray
    if (row) {

      const rows = Array.from(
        form.querySelectorAll('[formArrayName="details"] [formGroupName]')
      );

      const rowIndex = rows.indexOf(row);

      if (rowIndex !== -1) {

        const debit = this.debitInputs.toArray()[rowIndex]?.nativeElement;
        const credit = this.creditInputs.toArray()[rowIndex]?.nativeElement;
        const account = this.rowAccountSelect.toArray()[rowIndex];

        const addButton = this.addBtns.toArray()[rowIndex]?.nativeElement;

        // ArrowLeft from Add button -> Credit same row
        if (target === addButton) {
          credit?.focus();
          return;
        }

        // ArrowRight from Add button -> Account next row
        if (target === addButton) {
          this.rowAccountSelect.toArray()[rowIndex + 1]?.focus();
          return;
        }

        // ArrowLeft from Credit -> Debit
        if (target === credit) {
          debit?.focus();
          return;
        }

        // ArrowRight from Debit -> Credit
        if (target === debit) {
          credit?.focus();
          return;
        }

        // ArrowRight from Credit -> Add button
        if (target === credit) {
          addButton?.focus();
          return;
        }

        // ArrowLeft from Debit -> Account same row
        if (target === debit) {
          account?.focus();
          return;
        }
      }
    }

    // Normal navigation outside FormArray
    const elements = Array.from(
      form.querySelectorAll(`
        input:not([disabled]):not([readonly]),
        textarea:not([disabled]):not([readonly]),
        .mat-mdc-select,
        button:not([disabled])
      `)
    ).filter((el: any) =>
      el.offsetParent !== null &&
      el.tabIndex !== -1
    ) as HTMLElement[];

    const index = elements.findIndex(el =>
      el === target || el.contains(target)
    );

    if (index === -1) return;

    const nextIndex = event.key === 'ArrowLeft'
      ? index - 1
      : index + 1;

    elements[nextIndex]?.focus();

    return;
  }

  // ==================================
  // ENTER NAVIGATION
  // ==================================
  if (event.key === 'Enter' && !event.shiftKey) {

    event.preventDefault();

    const elements = Array.from(
      form.querySelectorAll(`
        input:not([disabled]):not([readonly]),
        textarea:not([disabled]):not([readonly]),
        .mat-mdc-select,
        button:not([disabled])
      `)
    ).filter((el: any) =>
      el.offsetParent !== null &&
      el.tabIndex !== -1
    ) as HTMLElement[];

    const index = elements.findIndex(el =>
      el === target || el.contains(target)
    );

    if (index > -1 && index < elements.length - 1) {
      elements[index + 1].focus();
    }
  }
}



// focusNext(select: MatSelect) {
//   setTimeout(() => {
//     const current = select._elementRef.nativeElement;

//     const form = current.closest('form');
//     if (!form) return;

//     const elements = Array.from(
//       form.querySelectorAll(
//         'input:not([disabled]), textarea:not([disabled]), .mat-mdc-select, button:not([disabled])'
//       )
//     ).filter(
//       (el: any) =>
//         el.offsetParent !== null &&
//         !el.hasAttribute('readonly')
//     ) as HTMLElement[];

//     const index = elements.findIndex(el => el === current);

//     if (index === -1) return;

//     const next = elements[index + 1];
//     if (!next) return;

//     // Next is a mat-select
//     if (next.classList.contains('mat-mdc-select')) {
//       next.focus();
//     } else {
//       // Next is input/textarea/button
//       next.focus();
//     }
//   });
// }

focusNext(select: MatSelect) {

  requestAnimationFrame(() => {

    requestAnimationFrame(() => {

      const current = select._elementRef.nativeElement;
      const form = current.closest('form');

      if (!form) return;

      const elements = Array.from(
        form.querySelectorAll(`
          input:not([disabled]),
          textarea:not([disabled]),
          .mat-mdc-select,
          button:not([disabled])
        `)
      ).filter((el: any) =>
        el.offsetParent !== null &&
        !el.hasAttribute('readonly')
      ) as HTMLElement[];

      const index = elements.indexOf(current);

      if (index === -1 || index >= elements.length - 1) return;

      const next = elements[index + 1];

      next.focus();

      // If next is mat-select, open it automatically (optional)
      if (next.classList.contains('mat-mdc-select')) {
        next.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'Enter',
            bubbles: true
          })
        );
      }

    });

  });

}

focusNextButton(button: HTMLElement, event?: KeyboardEvent) {

  event?.preventDefault();
  event?.stopPropagation();

  const form = button.closest('form');
  if (!form) return;

  const elements = Array.from(
    form.querySelectorAll(`
      input:not([disabled]):not([readonly]),
      textarea:not([disabled]),
      .mat-mdc-select,
      button:not([disabled])
    `)
  ).filter((el: any) =>
    el.offsetParent !== null &&
    el.tabIndex !== -1
  ) as HTMLElement[];

  const index = elements.indexOf(button);

  if (index >= 0 && index < elements.length - 1) {
    elements[index + 1].focus();
  }
}
focusNextRegd(select: MatSelect) {

  setTimeout(() => {

    const current = select._elementRef.nativeElement;

    const form = current.closest('form');

    if (!form) return;

    const elements = Array.from(
      form.querySelectorAll(
        `
        input:not([disabled]),
        textarea:not([disabled]),
        select:not([disabled]),
        .mat-mdc-select,
        button:not([disabled])
        `
      )
    ).filter(
      (el: any) =>
        el.offsetParent !== null &&
        !el.hasAttribute('readonly')
    ) as HTMLElement[];

    const index = elements.indexOf(current);

    if (index > -1 && index < elements.length - 1) {
      elements[index + 1].focus();
    }

  });
}

focusNextInput(current: HTMLElement) {
  setTimeout(() => {

    const form = current.closest('form');
    if (!form) return;

    const elements = Array.from(
      form.querySelectorAll(`
        input:not([disabled]):not([readonly]):not([tabindex="-1"]),
        textarea:not([disabled]):not([readonly]):not([tabindex="-1"]),
        .mat-mdc-select,
        button:not([disabled]):not([tabindex="-1"])
      `)
    ).filter((x: any) => x.offsetParent !== null) as HTMLElement[];

    const index = elements.indexOf(current);

    console.log(elements);
    console.log(index);

    if (index < 0) return;

    const next = elements[index + 1];

    if (!next) return;

    next.focus();

  }, 0);
}
focusNextButtonNext() {
  this.saveBtn.nativeElement.focus();
}
onAmountKeyDown(event: KeyboardEvent, index: number) {

  if (event.shiftKey && event.key === 'Enter') {
    event.preventDefault();
    this.addRowAndFocus();
    return;
  }

  if (event.key !== 'Enter' && event.key !== 'Tab') {
    return;
  }

  const control = this.details.at(index).get('amount');

  control?.markAsTouched();

  if (control?.invalid) {
    event.preventDefault();
    (event.target as HTMLInputElement).focus();
    return;
  }

  event.preventDefault();
  this.focusNextInput(event.target as HTMLElement);
}

addRowAndFocus(): void {
  this.addRow();

  this.cdr.detectChanges();

  setTimeout(() => {
    const lastSelect = this.rowAccountSelect.last;

    if (lastSelect) {
      lastSelect.open();
    }
  }, 150);
}

// onAddButtonEnter(event: Event): void {
//   const keyboardEvent = event as KeyboardEvent;

//   keyboardEvent.preventDefault();
//   keyboardEvent.stopPropagation();

//   if (keyboardEvent.shiftKey) {
//     this.saveBtn.nativeElement.focus();
//   } else {
//     this.addRowAndFocus();
//   }
// }

onAddButtonKeydown(event: KeyboardEvent): void {

  // Shift + Enter: Focus Save button
  if (event.key === 'Shift') {
    event.preventDefault();
    event.stopPropagation();

    this.saveBtn?.nativeElement.focus();
    return;
  }

  // Enter: Add new row
  if (event.key === 'Enter') {
    event.preventDefault();
    event.stopPropagation();

    this.addRowAndFocus();
    return;
  }

  // ArrowLeft: Focus previous Credit field
  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    event.stopPropagation();

    const index = this.addBtns.toArray().findIndex(
      btn => btn.nativeElement === event.target
    );

    if (index >= 0) {
      this.creditInputs.toArray()[index]?.nativeElement.focus();
    }
    return;
  }

  // ArrowRight: Focus next row Account select
  if (event.key === 'ArrowRight') {
    event.preventDefault();
    event.stopPropagation();

    const index = this.addBtns.toArray().findIndex(
      btn => btn.nativeElement === event.target
    );

    if (index >= 0) {
      this.rowAccountSelect.toArray()[index + 1]?.focus();
    }
  }
}
onAddButtonEnter(event: Event): void {

  const keyboardEvent = event as KeyboardEvent;

  keyboardEvent.preventDefault();
  keyboardEvent.stopPropagation();

  if (keyboardEvent.shiftKey) {
    this.saveBtn.nativeElement.focus();
    return;
  }

  this.addRowAndFocus();
}


handleMatSelectEnter(select: MatSelect, controlName: string) {

  const value = this.addEditForm.get(controlName)?.value;

  event?.preventDefault();

  if (select.panelOpen) {
    return;
  }

  // Value exists (including 0)
  if (value !== null && value !== undefined && value !== '') {
    this.focusNext(select);
  } else {
    select.open();
  }
}

handleMatSelectEnterIndex(
  event: Event,
  select: MatSelect,
  rowIndex: number,
  controlName: string
): void {

  const keyboardEvent = event as KeyboardEvent;

  if (select.panelOpen) {
    // Let Angular Material select the highlighted option.
    return;
  }

  keyboardEvent.preventDefault();
  keyboardEvent.stopPropagation();

  const value = this.details.at(rowIndex).get(controlName)?.value;

  if (!value) {
    select.open();
    return;
  }

  this.focusNext(select);
}
onAccountSelectClosed(select: MatSelect, rowIndex: number): void {

  const value = this.details.at(rowIndex).get('accountId')?.value;

  if (!value) {
    return;
  }

  setTimeout(() => {
    this.focusNext(select);
  }, 100);
}
 @ViewChild('unitSelect') unitSelect!: ElementRef;
 @ViewChild('addRowButton')
addRowButton!: ElementRef<HTMLButtonElement>;
@ViewChildren('addBtn')
addBtns!: QueryList<ElementRef<HTMLButtonElement>>;
@ViewChild('itemGroupSelect') itemGroupSelect!: ElementRef;
@ViewChild('accout') accout!: ElementRef;
@ViewChildren('rowAccountSelect')
rowAccountSelect!: QueryList<MatSelect>;
@ViewChildren('rowNarrationSelect') rowNarrationSelect!: QueryList<ElementRef>;
@ViewChildren('debitInput')
debitInputs!: QueryList<ElementRef<HTMLInputElement>>;

@ViewChildren('creditInput')
creditInputs!: QueryList<ElementRef<HTMLInputElement>>;
@ViewChild('saveBtn')

saveBtn!: ElementRef<HTMLButtonElement>;
 showSpiner = true;
  submit = false ;
  companyId:any;
  userName:any;
  
  alertMessage =''
  addEditForm!:FormGroup;
  genralVoucherId:any;
  successMessage = '';
  errorMessage = '';
  messageSuccess = true;
  listOfData: any[] = [];
  listOfVouhcerTyple: any[] = [];
   listOfHeading: any[] = []; 
   originalList: any[] = [];
   listOfAccount:any [] =[];
activeNarrationRow: number | null = null;
 
 alertShown = false;
 isShortcutTriggered = false;
 isDialogOpen = false;
 isCreatingAccount = false; // 🔥 NEW
  searchCtrl = new FormControl('');
  currentDropdown = '';
  
filteredLists: { [key: string]: any[] } = {};
rowSearchCtrls: FormControl[] = [];
filteredRowAccounts: any[][] = [];
  constructor(@Inject(MAT_DIALOG_DATA) public data:any,private fb: FormBuilder,private http:AllApiService,private cRouter:ActivatedRoute,
  private router: Router,private ngZone: NgZone,public dialog: MatDialog,
  private snackBar: MatSnackBar,
  private cdr: ChangeDetectorRef,public dialogRef: MatDialogRef<AddEditJournalVoucher>){}
 
ngOnInit(): void {

  const loggedUser = JSON.parse(
    localStorage.getItem('loggedUser') || '{}'
  );

  this.companyId = loggedUser.companyId;
  this.userName = loggedUser.username;

  // this.genralVoucherId = Number(this.data?.id || 0);
 this.genralVoucherId = Number(
  this.data?.id || this.data?.RefId || this.data?.VoucherId || 0
);


  // 1. Create form first
  this.makeForm();

  // 2. Initialize form subscriptions
  this.watchDateChange();
  this.watchVoucherType();

  // 3. Load initial row
  this.addRow();

  // 4. Load other dropdown data
  this.getAllData();
  this.getAllVoucherType();

  // 5. Load accounts
  this.getAllAccount();

  // 6. Load existing voucher in edit mode
  if (this.genralVoucherId > 0) {
    this.updateData();
  } else {
    this.showSpiner = false;
  }

  // 7. Global search
  this.searchCtrl.valueChanges.subscribe(search => {

    search = (search || '').toLowerCase().trim();

    switch (this.currentDropdown) {

      case 'account':
        this.filteredLists['account'] = this.listOfData.filter((x: any) =>
          (x.accountName || '').toLowerCase().includes(search)
        );
        break;

      case 'itemGroup':
        this.filteredLists['itemGroup'] = this.listOfAccount.filter((x: any) =>
          (x.itemGroupName || '').toLowerCase().includes(search)
        );
        break;

    }

  });

}


//  ngOnInit(): void {

//   this.companyId = JSON.parse(localStorage.getItem('loggedUser') || '{}').companyId;
//   this.userName = JSON.parse(localStorage.getItem('loggedUser') || '{}').username;

//   this.genralVoucherId = this.data?.id || 0;

//   this.getAllData();
//   this.getAllAccount();
//   this.getAllVoucherType();

//   this.makeForm();
//   this.watchDateChange();
//   this.watchVoucherType();

//   this.addRow();   // create first row

//   if (this.genralVoucherId) {
//     this.updateData();
//   } else {
//     this.showSpiner = false;
//   }

  
//   this.searchCtrl.valueChanges.subscribe(search => {

//   search = (search || '').toLowerCase();

//   switch (this.currentDropdown) {

//     case 'account':
//       this.filteredLists['account'] = this.listOfData.filter(x =>
//         (x.accountName || '').toLowerCase().includes(search)
//       );
//       break;

//     case 'itemGroup':
//       this.filteredLists['itemGroup'] = this.listOfAccount.filter((x:any) =>
//         (x.itemGroupName || '').toLowerCase().includes(search)
//       );
//       break;

     
//   }

// });


// }

handleTab(event: KeyboardEvent) {
  
  if (event.key === 'Tab') {
    const activeElement = document.activeElement as HTMLElement;

    if (this.accout && this.accout.nativeElement === activeElement) {
      this.checkAccount(this.accout.nativeElement);
    }
  }
}




onVoucherEnter(select: MatSelect, event?: KeyboardEvent) {
  event?.preventDefault();

  // Select the active/first option if nothing is selected
  if (!this.addEditForm.get('voucherNo')?.value) {
    const firstOption = select.options.first;
    if (firstOption) {
      this.addEditForm.get('voucherNo')?.setValue(firstOption.value);
    }
  }

  // Close the dropdown
  select.close();

  // Focus next control after the panel closes
  setTimeout(() => {
    this.focusNextRegd(select);
  }, 0);
}
handleTitleCase(event: KeyboardEvent, controlName: string) {
  const control = this.addEditForm.get(controlName);
  if (!control) return;

  const value = control.value || '';

  // Caps Lock → ALL CAPS
  if (event.getModifierState && event.getModifierState('CapsLock')) {
    control.setValue(value.toUpperCase(), { emitEvent: false });
  } 
  // Otherwise → Title Case
  else {
    const titleCase = value
      .toLowerCase()
      .replace(/\b\w/g, (c: string) => c.toUpperCase());

    control.setValue(titleCase, { emitEvent: false });
  }
}


onOpened(type: string, opened: boolean) {

  if (!opened) {
    return;
  }

  this.currentDropdown = type;

  // Clear previous search
  this.searchCtrl.setValue('', { emitEvent: false });

  switch (type) {

    case 'account':
      this.filteredLists['account'] = [...this.listOfData];
      break;

    case 'rowAccount':
      this.filteredLists['rowAccount'] = [...this.listOfAccount];
      break;
  }
}

onDropdownClosed(select: MatSelect, controlName: string) {

  this.searchCtrl.setValue('', { emitEvent: false });

  const currentValue = this.addEditForm.get(controlName)?.value;

  if (currentValue !== null && currentValue !== undefined && currentValue !== '') {
    setTimeout(() => this.focusNext(select), 100);
  }
}




getAllData() {
  this.http
    .getAllDataId(ApiUrl.listOfAccount, this.companyId)
    .subscribe((res: any) => {
      if (!res || !Array.isArray(res.data)) {
        this.listOfData = [];
       
        return;
      }

      // Filter by companyId
      const filtered = res.data.filter(
        (x: any) => x.companyId === 0 || x.companyId === this.companyId
      );

      // Store all filtered data in listOfSale (for the form)
     

      // Filter only BANK ACCOUNTS and CASH-IN-HAND for dropdown
      const accountTypes = ['BANK ACCOUNTS', 'CASH-IN-HAND'];
      this.listOfData = filtered.filter((x: any) =>
        accountTypes.includes(x.groupName)
      );

      // Sort dropdown list alphabetically
      this.listOfData.sort((a: any, b: any) =>
        a.accountName.localeCompare(b.accountName)
      );
this.filteredLists['account'] = [...this.listOfData];
      this.cdr.detectChanges();
    });
}

getAllAccount() {
  this.http
    .getAllDataId(ApiUrl.listOfAccount, this.companyId)
    .subscribe({
      next: (res: any) => {

        console.log('Total API Accounts:', res?.data?.length);

        if (!res || !Array.isArray(res.data)) {
          this.listOfAccount = [];
          this.filteredRowAccounts = [];
          return;
        }

        // Load all 51 accounts
        this.listOfAccount = res.data.sort(
          (a: any, b: any) =>
            (a.accountName || '').localeCompare(
              b.accountName || ''
            )
        );

        // Initialize dropdown for each row
        this.details.controls.forEach((_, index) => {

          if (!this.rowSearchCtrls[index]) {
            this.rowSearchCtrls[index] = new FormControl('');
          }

          // Show all accounts initially
          this.filteredRowAccounts[index] = [
            ...this.listOfAccount
          ];

        });

        console.log('List Of Account:', this.listOfAccount.length);
        console.log('Filtered Accounts:', this.filteredRowAccounts);

        this.cdr.detectChanges();
      },

      error: (error: any) => {
        console.error('Account API Error:', error);
        this.listOfAccount = [];
        this.filteredRowAccounts = [];
      }
    });
}


getAllVoucherType() {
  this.http
    .getAllData(ApiUrl.getTypeOfJournalVoucheType)
    .subscribe({
      next: (res: any) => {

        console.log('Voucher Type API Response:', res);

        // API returns directly:
        // [
        //   {
        //     voucherId: 1,
        //     type: "Journal"
        //   }
        // ]

        if (!Array.isArray(res)) {
          this.listOfVouhcerTyple = [];
          this.originalList = [];
          return;
        }

        // Sort by Type
        this.originalList = res.sort(
          (a: any, b: any) =>
            (a.type || '').localeCompare(b.type || '')
        );

        // Copy for dropdown/list
        this.listOfVouhcerTyple = [
          ...this.originalList
        ];

        this.cdr.detectChanges();

        console.log(
          'Voucher Types:',
          this.listOfVouhcerTyple
        );
      },

      error: (error: any) => {

        console.error(
          'Error loading Voucher Types:',
          error
        );

        this.listOfVouhcerTyple = [];
        this.originalList = [];
      }
    });
}




onItemClosed(select: MatSelect, index: number) {

  const value = this.details.at(index).get('accountId')?.value;

  if (value) {
    setTimeout(() => {
      this.focusNextRegd(select);
    }, 100);
  }
}


formatToDDMMYYYY(dateStr: string | Date): string {
  if (!dateStr) return '';

  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '';

  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();

  return `${dd}-${mm}-${yyyy}`;
}


 




updateData(): void {

  this.showSpiner = true;

  this.http.getAllDataId(
    ApiUrl.getJournalVoucherById,
    this.genralVoucherId
  ).subscribe({

    next: (res: any) => {

      console.log('Journal Voucher API Response:', res);

      // Supports direct object OR { success: true, data: {...} }
      const data = res?.data ?? res;

      if (!data || data.id == null) {
        console.error('Voucher data not found:', res);
        this.showSpiner = false;
        return;
      }

      // Patch master fields
      this.addEditForm.patchValue({
        id: data.id,
        companyId: data.companyId,
        type: Number(data.type),
        date: this.formatToDDMMYYYY(data.date),
        day: data.day,
        seriaNumber: data.seriaNumber || '',
        dTotal: Number(data.dTotal || 0),
        cTotal: Number(data.cTotal || 0)
      });

      // Clear previous rows
      this.details.clear();
      this.rowSearchCtrls = [];
      this.filteredRowAccounts = [];

      // Populate details FormArray
      (data.details || []).forEach((x: any, index: number) => {

        this.details.push(this.createDetailRow({
          accountId: Number(x.accountId),
          station: x.station || '',
          narration: x.narration || '',
          debit: Number(x.debit || 0),
          credit: Number(x.credit || 0)
        }));

        this.rowSearchCtrls[index] = new FormControl('');

        this.filteredRowAccounts[index] = [...this.listOfAccount];

        this.rowSearchCtrls[index].valueChanges.subscribe(value => {

          const search = (value || '').toLowerCase().trim();

          this.filteredRowAccounts[index] = this.listOfAccount
            .filter((a: any) =>
              (a.accountName || '').toLowerCase().includes(search)
            )
            .sort((a: any, b: any) => {

              const aName = (a.accountName || '').toLowerCase();
              const bName = (b.accountName || '').toLowerCase();

              if (aName.startsWith(search) && !bName.startsWith(search)) return -1;
              if (!aName.startsWith(search) && bName.startsWith(search)) return 1;

              return aName.localeCompare(bName);
            });

        });

      });

      // Update totals
      this.addEditForm.patchValue({
        dTotal: this.dTotal,
        cTotal: this.cTotal
      });

      console.log('Patched Master:', this.addEditForm.getRawValue());
      console.log('Patched Details:', this.details.value);

      this.showSpiner = false;
      this.cdr.detectChanges();

    },

    error: (err: any) => {

      console.error('Journal Voucher Error:', err);

      this.showSpiner = false;

      this.snackBar.open(
        'Unable to load Journal Voucher',
        'Close',
        { duration: 3000 }
      );

      this.cdr.detectChanges();
    }

  });

}





watchVoucherType() {
  this.addEditForm.get('voucherNo')?.valueChanges.subscribe(type => {
    const value = type === 'Receipt' ? 'CR' : 'DR';
    this.details.controls.forEach((row: any) => {
      row.get('crOrDr')?.setValue(value); // always overwrite
    });
  });
}


watchDateChange() {
  this.addEditForm.get('date')?.valueChanges.subscribe(date => {
    if (!date) return;

    const parts = date.split('-'); // dd-MM-yyyy
    if (parts.length !== 3) return;

    const newDate = new Date(+parts[2], +parts[1] - 1, +parts[0]);
    const day = newDate.toLocaleDateString('en-US', { weekday: 'long' });

    this.addEditForm.patchValue({ day }, { emitEvent: false });
  });
}



// checkAccount(select: any) {

//   const value = this.addEditForm.get('accountName')?.value;

//   if (!value && !this.alertShown) {

//     this.alertShown = true;

//     alert('Please select Account Name first');

//     setTimeout(() => {
//       select.focus();
//       this.alertShown = false;
//     }, 100);

//   }
// }

checkAccount(select: any) {

  // 🚫 BLOCK in all these cases
  if (
    this.isShortcutTriggered ||
    this.isDialogOpen ||
    this.isCreatingAccount
  ) return;

  const element = select?.nativeElement || select;
  const value = this.addEditForm.get('accountName')?.value;

  if (!value) {
    if (!this.alertShown) {
      this.alertShown = true;

      alert('Please select Account Name first');

      setTimeout(() => {
        element.focus();
        this.alertShown = false;
      }, 100);
    }
  }
}


// checkRowAccount(index: number, select: any) {

//   const value = this.details.at(index).get('accountId')?.value;

//   if (!value) {

//     alert('Please select Account Name');

//     setTimeout(() => {
//       select.focus();
//     }, 100);

//   }

// }

checkRowAccount(index: number, select: any) {

  if (
    this.isShortcutTriggered ||
    this.isDialogOpen ||
    this.isCreatingAccount
  ) return;

  const value = this.details.at(index).get('accountId')?.value;

  if (!value) {
    alert('Please select Account Name');

    setTimeout(() => {
      select.focus();
    }, 100);
  }
}

formatDateInput(event: any) {
  let value = event.target.value;

  // remove all non-digits
  value = value.replace(/\D/g, '');

  if (value.length > 2 && value.length <= 4) {
    value = value.replace(/(\d{2})(\d+)/, '$1-$2');
  } else if (value.length > 4) {
    value = value.replace(/(\d{2})(\d{2})(\d+)/, '$1-$2-$3');
  }

  value = value.substring(0, 10); // dd-MM-yyyy max length

  event.target.value = value;
  this.addEditForm.get('date')?.setValue(value, { emitEvent: false });
}

onAccountChange(index: number) {

  const accountId = this.details.at(index).get('accountId')?.value;

  if (!accountId) return;

  // 🔍 Find selected account from listOfSale
  const selectedAccount = this.listOfAccount.find(
    (x: any) => x.id == accountId
  );

  if (!selectedAccount) return;

  // ✅ Patch stateName OR cityName (your choice)
  this.details.at(index).patchValue({
    station: selectedAccount.stateName   // 🔥 OR cityName
  });

}
makeForm() {
const today = new Date();

const formattedDate =
  `${String(today.getDate()).padStart(2, '0')}-` +
  `${String(today.getMonth() + 1).padStart(2, '0')}-` +
  `${today.getFullYear()}`;
  const day = today.toLocaleDateString('en-US', { weekday: 'long' });

  this.addEditForm = this.fb.group({
  id: [0],
    companyId: [this.companyId],
    type: [1],
    date: [formattedDate],
    day: [day],
    seriaNumber: [''],
    dTotal: [0],
    cTotal: [0],
    details: this.fb.array([])

  });

}
convertDateToApiFormat(date: string): string {
  const [day, month, year] = date.split('-');

  return `${year}-${month}-${day}`;
}

get details(): FormArray {
  return this.addEditForm.get('details') as FormArray;
}



// createDetailRow(data?: any): FormGroup {
//   return this.fb.group({
//     accountId: [data?.accountId ?? ''],
//     station: [data?.station ?? ''],
//     narration: [data?.narration ?? ''],
//     debit: [data?.debit ?? 0],
//     credit: [data?.credit ?? 0]
//   });
// }
createDetailRow(data?: any): FormGroup {
  return this.fb.group({
    accountId: [data?.accountId ?? ''],
    station: [data?.station ?? ''],
    narration: [data?.narration ?? ''],
    debit: [data?.debit ?? 0],
    credit: [data?.credit ?? 0]
  });
}

loadReceipt(data: any) {
  const formattedDate = this.formatToDDMMYYYY(data.date);

  this.addEditForm.patchValue({
    id: data.id,
    type: data.type,
    date: formattedDate, // always dd-MM-yyyy
    day: data.day,
    seriaNumber: data.seriaNumber,
    dTotal: data.dTotal,
    cTotal: data.cTotal
  });

  this.details.clear();

  data.Details.forEach((x: any) => {
    this.details.push(this.createDetailRow(x));
  });
}
// addRow(){
//    this.activeNarrationRow = null;
//   this.details.push(this.createDetailRow());
//   const index = this.details.length - 1;

//   this.rowSearchCtrls[index] = new FormControl('');

//   this.filteredRowAccounts[index] = [...this.listOfAccount];

//   this.rowSearchCtrls[index].valueChanges.subscribe(value => {

//     const search = (value || '').toLowerCase();

//     this.filteredRowAccounts[index] = this.listOfAccount.filter(x =>
//       (x.accountName || '').toLowerCase().includes(search)
//     ).sort((a: any, b: any) => {

//       const aName = (a.accountName || '').toLowerCase();
//       const bName = (b.accountName || '').toLowerCase();

//       // Items starting with the search text come first
//       const aStarts = aName.startsWith(search);
//       const bStarts = bName.startsWith(search);

//       if (aStarts && !bStarts) return -1;
//       if (!aStarts && bStarts) return 1;

//       // Then alphabetical order
//       return aName.localeCompare(bName);
//     });

  

//   });
//   this.cdr.detectChanges(); // 🔥 MUST
// }
addRow() {
  this.activeNarrationRow = null;

  // ==========================================
  // FIND CURRENT DEBIT / CREDIT DIFFERENCE
  // ==========================================
  const totalDebit = this.dTotal;
  const totalCredit = this.cTotal;

  const newRowData: any = {};

  // If Debit is greater -> new row Credit gets difference
  if (totalDebit > totalCredit) {
    newRowData.credit = totalDebit - totalCredit;
    newRowData.debit = 0;
  }

  // If Credit is greater -> new row Debit gets difference
  else if (totalCredit > totalDebit) {
    newRowData.debit = totalCredit - totalDebit;
    newRowData.credit = 0;
  }

  // If both are equal -> keep both 0
  else {
    newRowData.debit = 0;
    newRowData.credit = 0;
  }

  this.details.push(this.createDetailRow(newRowData));

  const index = this.details.length - 1;

  this.rowSearchCtrls[index] = new FormControl('');

  this.filteredRowAccounts[index] = [...this.listOfAccount];

  this.rowSearchCtrls[index].valueChanges.subscribe(value => {

    const search = (value || '').toLowerCase();

    this.filteredRowAccounts[index] = this.listOfAccount
      .filter(x =>
        (x.accountName || '').toLowerCase().includes(search)
      )
      .sort((a: any, b: any) => {

        const aName = (a.accountName || '').toLowerCase();
        const bName = (b.accountName || '').toLowerCase();

        // Items starting with search text first
        const aStarts = aName.startsWith(search);
        const bStarts = bName.startsWith(search);

        if (aStarts && !bStarts) return -1;
        if (!aStarts && bStarts) return 1;

        return aName.localeCompare(bName);
      });

  });

  this.cdr.detectChanges();
}


focusAddButton(index: number): void {
  setTimeout(() => {
    this.addBtns.toArray()[index]?.nativeElement.focus();
  });
}

focusCredit(index: number): void {
  setTimeout(() => {
    this.creditInputs.toArray()[index]?.nativeElement.focus();
  });
}
isDebitEntered(index: number): boolean {
  const debit = Number(
    this.details.at(index).get('debit')?.value ?? 0
  );

  return debit !== 0;
}

isCreditEntered(index: number): boolean {
  const credit = Number(
    this.details.at(index).get('credit')?.value ?? 0
  );

  return credit !== 0;
}

onAmountFocus(index: number, field: 'debit' | 'credit'): void {
  const control = this.details.at(index).get(field);

  if (Number(control?.value) === 0) {
    control?.setValue(null);
  }
}

onAmountInput(index: number, field: 'debit' | 'credit'): void {
  const row = this.details.at(index);

  const currentValue = row.get(field)?.value;

  if (currentValue === '' || currentValue === null) {
    return;
  }

  const otherField = field === 'debit' ? 'credit' : 'debit';

  // Prevent entering both Debit and Credit
  if (Number(currentValue) !== 0) {
    row.get(otherField)?.setValue(0);
  }
}
onDebitEnter(event: Event, index: number): void {
  event.preventDefault();
  event.stopPropagation();

  const debit = Number(
    this.details.at(index).get('debit')?.value ?? 0
  );

  if (debit === 0) {
    this.focusCredit(index);
  } else {
    this.focusAddButton(index);
  }
}

onDebitTab(event: Event, index: number): void {
  event.preventDefault();
  event.stopPropagation();

  const debit = Number(
    this.details.at(index).get('debit')?.value ?? 0
  );

  if (debit === 0) {
    this.focusCredit(index);
  } else {
    this.focusAddButton(index);
  }
}

onCreditEnter(event: Event, index: number): void {
  event.preventDefault();
  event.stopPropagation();

  this.focusAddButton(index);
}

onCreditTab(event: Event, index: number): void {
  event.preventDefault();
  event.stopPropagation();

  this.focusAddButton(index);
}

onCreditArrowLeft(event: KeyboardEvent, index: number): void {
  const credit = Number(this.details.at(index).get('credit')?.value || 0);
  const debit = Number(this.details.at(index).get('debit')?.value || 0);

  if (credit === 0 && debit > 0) {
    event.preventDefault();
    event.stopPropagation();
    this.debitInputs.toArray()[index]?.nativeElement.focus();
  }
}

get dTotal(): number {
  return this.details.controls.reduce((total, row) => {
    return total + Number(row.get('debit')?.value || 0);
  }, 0);
}

get cTotal(): number {
  return this.details.controls.reduce((total, row) => {
    return total + Number(row.get('credit')?.value || 0);
  }, 0);
}
onRowOpened(index: number, opened: boolean) {

  if (!opened) return;
  console.log('listOfAccount', this.listOfAccount);

  this.rowSearchCtrls[index].setValue('', { emitEvent: false });

  this.filteredRowAccounts[index] = [...this.listOfAccount];
}
removeRow(index: number): void {
  if (this.details.length > 1) {
    this.details.removeAt(index);
    this.rowSearchCtrls.splice(index, 1);
    this.filteredRowAccounts.splice(index, 1);
    this.activeNarrationRow = null;
    this.cdr.detectChanges();
  }
}

setNarration(index: number, event: any) {

  const value = event.target.value;

  this.details.at(index).get('narration')?.setValue(value);

}
onSubmit(): void {
  if (this.isSaving) return;

  this.submit = true;

  if (this.addEditForm.invalid) {
    this.addEditForm.markAllAsTouched();
    return;
  }

  const formValue = this.addEditForm.getRawValue();

  const payload = {
    id: Number(formValue.id || 0),
    companyId: Number(this.companyId),
    type: Number(formValue.type || 0),
   date: this.convertDateToApiFormat(formValue.date),
    day: formValue.day,
    seriaNumber: formValue.seriaNumber || '',
    dTotal: Number(this.dTotal || 0),
    cTotal: Number(this.cTotal || 0),
    details: formValue.details.map((row: any) => ({
      accountId: Number(row.accountId || 0),
      station: row.station || '',
      narration: row.narration || '',
      debit: Number(row.debit || 0),
      credit: Number(row.credit || 0)
    }))
  };

  this.isSaving = true;

  this.http.addEditDataVoucher(ApiUrl.addEditJournalVoucher, payload)
    .subscribe({
      next: (res: any) => {
        this.isSaving = false;

        if (res?.success) {
          this.snackBar.open(
            res.message || 'Voucher saved successfully',
            'Close',
            { duration: 3000 }
          );

          this.addEditForm.patchValue({
            id: 0,
            companyId: this.companyId,
            type: 0,
            seriaNumber: '',
            dTotal: 0,
            cTotal: 0
          });

          this.details.clear();
          this.rowSearchCtrls = [];
          this.filteredRowAccounts = [];

          this.addRow();

          this.submit = false;
          this.addEditForm.markAsPristine();
          this.addEditForm.markAsUntouched();

          this.getAllData();
          this.getAllAccount();
        } else {
          this.snackBar.open(
            res?.message || 'Unable to save voucher',
            'Close',
            { duration: 3000 }
          );
        }
      },
      error: (error: any) => {
        this.isSaving = false;

        this.snackBar.open(
          error?.error?.message || 'Server error',
          'Close',
          { duration: 3000 }
        );
      }
    });
}


get isEditMode(): boolean {
  return !!this.genralVoucherId && this.genralVoucherId > 0;
}






isNarrationInList(value: string): boolean {

  if (!value) return false;

  return this.listOfVouhcerTyple.some(
    (x: any) => x.narration === value
  );

}
openAccountMaster(data?: any) {
  const dialogRef = this.dialog.open(AddEditAccount, {
     width: '95vw',
     maxWidth: '1500px',
     maxHeight: '100vh',   // only limit, not fixed height
    data: data || null
  });

  dialogRef.afterClosed().subscribe(result => {
    if (result) {
       this.getAllData(); // reload list automatically
       this.getAllAccount();
    }
  });
}
openNarrationMaster(data?: any) {
  const dialogRef = this.dialog.open(AddEditNarration, {
    width: '95vw',
    maxWidth: '1200px',
    data: data || null
  });

  dialogRef.afterClosed().subscribe(result => {
    if (result) {
      this.getAllVoucherType(); // reload list
    }
  });
}
  
  changeLocation() {

    // save current route first
    let currentRoute = this.router.url;
    console.log("rute" , currentRoute)
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
    this.router.navigate([currentRoute]); // navigate to same route
    }); 
  }

  get f() {
    return this.addEditForm.controls;
    
  }

  closeModel(): void {
     this.dialogRef.close(true);
    
   
  }
}
