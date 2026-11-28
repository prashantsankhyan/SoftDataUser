import { CommonModule, TitleCasePipe } from '@angular/common';
import { ChangeDetectorRef, Component, Inject,AfterViewInit, NgZone, ViewChild, ElementRef, HostListener, ViewChildren, QueryList } from '@angular/core';

import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { FormControl } from '@angular/forms';
import { MatAutocompleteTrigger } from '@angular/material/autocomplete';

import { finalize } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MaterialModule } from '../../../material.module';
import { AllApiService } from '../../../_core/_service/all-api.service';
import { ApiUrl } from '../../../_core/apiUrl';
import { AddEditAccount } from '../../account-master/add-edit-account/add-edit-account';
import { AddEditSaleHeading } from '../../sale-heading/add-edit-sale-heading/add-edit-sale-heading';
import { AddEditItemMaster } from '../../item-master/add-edit-item-master/add-edit-item-master';
import { AddEditTaxTable } from '../../tax-table-master/add-edit-tax-table/add-edit-tax-table';
import { AddEditTransportMaster } from '../../transport-master/add-edit-transport-master/add-edit-transport-master';
import { AddEditUnitMaster } from '../../unit-master/add-edit-unit-master/add-edit-unit-master';
import { SalePdf } from '../sale-pdf/sale-pdf';
import { MatSelect } from '@angular/material/select';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { MatTooltip, MatTooltipModule } from '@angular/material/tooltip';
import { ConfirmItemDelete } from '../confirm-item-delete/confirm-item-delete';

@Component({
  selector: 'app-add-edit-sale-with-changes',
 imports: [CommonModule,MaterialModule,RouterModule,ReactiveFormsModule,FormsModule,
    NgxMatSelectSearchModule,MatTooltipModule
  ],
  templateUrl: './add-edit-sale-with-changes.html',
  styleUrl: './add-edit-sale-with-changes.scss',
  providers: [TitleCasePipe]
})
export class AddEditSaleWithChanges {

  @HostListener('keydown', ['$event'])
  
onKeyDown(event: KeyboardEvent) {

  if (this.isSaving) {
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }

  if (event.repeat) {
    event.preventDefault();
    return;
  }

  if (event.defaultPrevented) {
    return;
  }

  if (event.key !== 'Enter') {
    return;
  }

  const target = event.target as HTMLElement;

  if (target.tagName === 'TEXTAREA' && event.shiftKey) {
    return;
  }


   const input = target as HTMLInputElement;

  if (input.getAttribute('formControlName') === 'rowTotal') {

    const rowIndex = Number(input.getAttribute('data-row'));

    if (!isNaN(rowIndex)) {

      const row = this.saleInvoiceDetails.at(rowIndex) as FormGroup;
      const rowTotal = Number(row.get('rowTotal')?.value) || 0;

      console.log('Row Index:', rowIndex);
      console.log('Row Total:', rowTotal);

      // Stop if Row Total is 0
      if (rowTotal === 0) {
        event.preventDefault();
        input.focus();
        return;
      }
    }
  }

  // Check if Enter was pressed on the Add (+) button
  const row = target.getAttribute('data-row');
  if (row !== null) {
    event.preventDefault();
    this.handleAddRow(+row);
    return;
  }

  event.preventDefault();

  const form = target.closest('form');
  if (!form) return;

  const elements = Array.from(
    form.querySelectorAll(`
      input:not([disabled]),
      textarea:not([disabled]),
      select:not([disabled]),
      button:not([disabled]),
      .mat-mdc-select-trigger,
      [tabindex]
    `)
  ).filter((el: any) =>
    el.offsetParent !== null &&
    !el.hasAttribute('readonly') &&
    el.tabIndex !== -1
  ) as HTMLElement[];

  const index = elements.indexOf(target);

  if (index > -1 && index < elements.length - 1) {
    elements[index + 1].focus();
  } else {
    // this.onSubmit();
  }
}
  
// focusNextRegd(select: MatSelect) {

//   requestAnimationFrame(() => {
//     requestAnimationFrame(() => {

//       const current = select._elementRef.nativeElement;
//       const form = current.closest('form');
//       if (!form) return;

//       const elements = Array.from(
//         form.querySelectorAll(`
//           input:not([disabled]),
//           textarea:not([disabled]),
//           select:not([disabled]),
//           .mat-mdc-select,
//           button:not([disabled])
//         `)
//       ).filter((el: any) =>
//         el.offsetParent !== null &&
//         !el.hasAttribute('readonly')
//       ) as HTMLElement[];

//       const index = elements.indexOf(current);

//       if (index > -1 && index < elements.length - 1) {
//         elements[index + 1].focus();
//       }

//     });
//   });
// }
focusNextRegd(select: MatSelect) {

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {

      const current = select._elementRef.nativeElement;
      const form = current.closest('form');
      if (!form) return;

      const elements = Array.from(
        form.querySelectorAll(`
          input:not([disabled]),
          textarea:not([disabled]),
          select:not([disabled]),
          .mat-mdc-select,
          button:not([disabled])
        `)
      ).filter((el: any) =>
        el.offsetParent !== null &&
        !el.hasAttribute('readonly') &&
        el.getAttribute('tabindex') !== '-1'
      ) as HTMLElement[];

      const index = elements.indexOf(current);

      if (index > -1 && index < elements.length - 1) {
        elements[index + 1].focus();
      }

    });
  });
}
onInvoiceNoKeydown(event: KeyboardEvent) {

  if (event.key === 'Enter' || event.key === 'Tab') {

    event.preventDefault();

    this.invoiceDateInput?.nativeElement.focus();

  }
}
focusNext(event: KeyboardEvent, index: number) {
  if (event.key !== 'Enter') {
    return;
  }

  event.preventDefault();

  const inputs = Array.from(
    document.querySelectorAll('input, select, textarea')
  ) as HTMLElement[];

  let nextIndex = index + 1;

  while (
    nextIndex < inputs.length &&
    inputs[nextIndex].getAttribute('formcontrolname') === 'hsn'
  ) {
    nextIndex++;
  }

  inputs[nextIndex]?.focus();
}

  @ViewChild(MatAutocompleteTrigger)
autocomplete!: MatAutocompleteTrigger;
@ViewChildren(MatSelect)
matSelects!: QueryList<MatSelect>;
@ViewChildren('itemSelect') itemSelects!: QueryList<ElementRef>;
 @ViewChild('accountSelect') accountSelect!: MatSelect;
   @ViewChild('invoiceNoInput')
 invoiceNoInput!: ElementRef<HTMLInputElement>;
 
  @ViewChild('accountShipTo') accountShipTo!: ElementRef;
  @ViewChild('invoiceHeading') invoiceHeading!: ElementRef;
@ViewChildren('slectItem') slectItem!: QueryList<ElementRef>;
@ViewChildren('unit') unit!: QueryList<ElementRef>;
@ViewChildren('slectTax') slectTax!: QueryList<ElementRef>;
@ViewChildren('slectTransport') slectTransport!: QueryList<ElementRef>;
 @ViewChild('transportManualInput') transportManualInput!: ElementRef;
 @ViewChildren('deleteBtn')
deleteButtons!: QueryList<ElementRef<HTMLButtonElement>>;
@ViewChildren('addBtn')
addButtons!: QueryList<ElementRef<HTMLButtonElement>>;
@ViewChild('valueInput')
valueInput!: ElementRef<HTMLInputElement>;
@ViewChild('billNo', { static: false })
billNoInput!: ElementRef<HTMLInputElement>;
@ViewChild('value1Input')
value1Input!: ElementRef<HTMLInputElement>;
@ViewChild('saveButton') saveButton!: ElementRef<HTMLButtonElement>;
@ViewChild('otherChargeSelect1') otherChargeSelect1!: MatSelect;
@ViewChild('addNewButton')
addNewButton!: ElementRef<HTMLButtonElement>;
@ViewChild('invoiceDateInput')
invoiceDateInput!: ElementRef<HTMLInputElement>;
@ViewChildren('taxSelect')
taxSelects!: QueryList<MatSelect>;
@ViewChild('advanceInput')
advanceInput!: ElementRef<HTMLInputElement>;
 isSaving = false;
 showSpiner = true;
  submit = false ;
  companyId:any;
  userName:any;
  isEditing = false;
  alertMessage =''
  addEditForm!:FormGroup;
  categoryId:any;
  successMessage = '';
  errorMessage = '';
  messageSuccess = true;
  listOfData: any[] = [];

  listOfSaleHeadingData: any[]=[];
  listOfAllAccount:any []=[];
  otherValueAccount:any[]=[];
  listOfShareTo:any []=[];
  listOfTransport:any []=[];
  listOfAllItem:any []=[];
  
  itemSearchControls:
FormControl[] = [];
  listOfTaxTableData:any []= [];
   originalList: any[] = [];
   listOfUnit:any[]=[];
   calculateFromPercent!: () => void;
   calculateFromAmount!: () => void;
   isPopupOpen = false;
   lastShiftTime = 0;
   screenConfig: any;
   headingPermission: string = '0';
   displayCentralGstRate:any;
displayLocalGstRate:any;
displayTcsRate:any;
displaySwachBharatRate:any;
  showTransportManual: boolean = false;
 partySearchControl = new FormControl('');
filteredAccounts: any[] = [];
filteredLists: { [key: string]: any[] } = {};
 currentDropdown = '';
 searchCtrl = new FormControl('');

itemSearchCtrls: { [key: number]: FormControl } = {};
filteredItems: { [key: number]: any[] } = {};
taxSearchCtrls: { [key: number]: FormControl } = {};
filteredTaxes: { [key: number]: any[] } = {};
currentRow = -1;
showAddNewOption = false;

private itemArrowLeftBack = false;
private itemEnterNavigation = false;
originalInvoiceHeadingId: number | null = null;
originalInvoiceNo: string = '';
  constructor(@Inject(MAT_DIALOG_DATA) public data:any,private fb: FormBuilder,private titleCase: TitleCasePipe ,private http:AllApiService,private cRouter:ActivatedRoute,
  private router: Router,private ngZone: NgZone,public dialog: MatDialog,
  private snackBar: MatSnackBar,
  private cdr: ChangeDetectorRef,public dialogRef: MatDialogRef<AddEditSaleWithChanges>){}
 

  ngOnInit(): void {
    this.companyId = JSON.parse(localStorage.getItem('loggedUser') || '{}').companyId;
     this.userName = JSON.parse(localStorage.getItem('loggedUser') || '{}').username;
    
    
    this.data;
    
    
      this.categoryId = Number(this.data?.saleInvoiceId) || 0;
      this.isEditing = this.categoryId > 0;
   
 
    this.makeForm();
     this.setupValueChanges();
  this.loadInitialData(); // 🔥 SINGLE ENTRY POINT
this.getInvoiceHeading();
  
    if(this.categoryId) { 
      
      //  this.updateData() ;
      
   }
   else{
   this.showSpiner = false;
      }
   }

   
   private setupValueChanges(): void {

  this.addEditForm.get('invoiceHeadingInt')?.valueChanges
    .subscribe(val => {
      if (val && !this.isEditMode) {
        this.getNextInvoiceNumber(val);
      }
    });

  this.addEditForm.get('value')?.valueChanges.subscribe(v => {
    this.updateOtherChargeValidation('value', 'otherCharge', v);
    this.recalculateSubTotal();
  });

  this.addEditForm.get('value1')?.valueChanges.subscribe(v => {
    this.updateOtherChargeValidation('value1', 'otherCharge1', v);
    this.recalculateSubTotal();
  });
   this.addEditForm.get('accountId')?.valueChanges.subscribe((val:any)=>{
    
    const shipTo = this.addEditForm.get('shipTo')?.value;

    // Only auto fill if ShipTo is empty
    if(val && (!shipTo || shipTo === 0)){
      this.addEditForm.patchValue({
        shipTo: val
      });
    }

  });
    this.searchCtrl.valueChanges.subscribe(search => {

  search = (search || '').toLowerCase();

  switch (this.currentDropdown) {

    case 'party':
      this.filteredLists['party'] = this.listOfAllAccount.filter(x =>
        (x.accountName || '').toLowerCase().includes(search)
      ).sort((a, b) => {
      const aName = (a.accountName || '').toLowerCase();
      const bName = (b.accountName || '').toLowerCase();

      const aStarts = aName.startsWith(search);
      const bStarts = bName.startsWith(search);

      if (aStarts && !bStarts) return -1;
      if (!aStarts && bStarts) return 1;

      return aName.localeCompare(bName);
    });
     
      break;



     
  }

});

}

onOpened(type: string, opened: boolean,index?: number) {

  if (!opened) {
    return;
  }

  this.currentDropdown = type;

  // Clear previous search
  this.searchCtrl.setValue('', { emitEvent: false });

  switch (type) {

    case 'party':
      this.filteredLists['party'] = [...this.listOfAllAccount];
      break;

    case 'item':

  this.saleInvoiceDetails.controls.forEach((_, index) => {

    this.filteredItems[index] = [...this.listOfAllItem];
    console.log('FILTERED ITEM:', this.filteredItems[index][0]);

    this.itemSearchCtrls[index]?.setValue('', {
      emitEvent: false
    });

  });

  break;

  case 'tax':
    this.saleInvoiceDetails.controls.forEach((_, index) => {

  this.filteredTaxes[index] = this.listOfTaxTableData.filter(
    tax => tax.gstVatClassName === 'Sale/In'
  );

  this.taxSearchCtrls[index]?.setValue('', {
    emitEvent: false
  });

});

  // this.saleInvoiceDetails.controls.forEach((_, index) => {

  //   this.filteredTaxes[index] = [...this.listOfTaxTableData];

  //   this.taxSearchCtrls[index]?.setValue('', {
  //     emitEvent: false
  //   });

  // });

break;
    
  }
}


onItemClosed(select: MatSelect, index: number): void {

  // =====================================================
  // ARROW LEFT -> BACK
  // =====================================================

  if (this.itemArrowLeftBack) {

    this.itemArrowLeftBack = false;

    return;
  }

  // =====================================================
  // ENTER ALREADY HANDLED
  // DON'T MOVE FORWARD AGAIN
  // =====================================================

  if (this.itemEnterNavigation) {

    this.itemEnterNavigation = false;

    return;
  }

  // =====================================================
  // NORMAL CLOSE
  // =====================================================

  const value =
    this.saleInvoiceDetails
      .at(index)
      .get('itemId')
      ?.value;

  if (value && value != 0) {

    setTimeout(() => {

      this.focusNextRegd(select);

    }, 100);
  }
}

onDropdownClosed(select: MatSelect, controlName: string) {

  Object.keys(this.itemSearchCtrls).forEach(key => {

  this.itemSearchCtrls[+key]?.setValue('', {
    emitEvent: false
  });

  this.filteredItems[+key] = [...this.listOfAllItem];

});

  const currentValue = this.addEditForm.get(controlName)?.value;

  if (currentValue !== null && currentValue !== undefined && currentValue !== '') {
    setTimeout(() => this.focusNextRegd(select), 100);
  }
}


// onPartyKeyDown(event: KeyboardEvent) {
//   const headingId = this.addEditForm.get('accountId')?.value;

//   if (event.key === 'Tab' && !headingId) {
//     event.preventDefault(); // stop tab movement
//     this.addEditForm.get('accountId')?.markAsTouched();
//     alert('Please select Invoice Heading first');
//   }
// }

// onPartyKeyDown(event: KeyboardEvent) {
//   const accountId = this.addEditForm.get('accountId')?.value;

//   if (
//     (event.key === 'Enter' || event.key === 'Tab') &&
//     (!accountId || accountId == 0)
//   ) {
//     event.preventDefault();
//     event.stopPropagation();

//     this.addEditForm.get('accountId')?.markAsTouched();

//     this.snackBar.open('Please select Party Name', 'Close', {
//       duration: 2000
//     });

//     // setTimeout(() => {
//     //   this.accountSelect.focus();
//     //   this.accountSelect.open(); // optional
//     // });
//          setTimeout(() => {
//     this.focusNextRegd(this.accountSelect);
//   }, 200);

//     return;
//   }
// }
onPartyKeyDown(event: KeyboardEvent) {

  // LEFT ARROW → Invoice Date
  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    event.stopPropagation();

    this.accountSelect.close();

    setTimeout(() => {
      this.invoiceDateInput?.nativeElement.focus();
    }, 100);

    return;
  }

  // EXISTING ENTER / TAB
  const accountId = this.addEditForm.get('accountId')?.value;

  if (
    (event.key === 'Enter' || event.key === 'Tab') &&
    (!accountId || accountId == 0)
  ) {
    event.preventDefault();
    event.stopPropagation();

    this.addEditForm.get('accountId')?.markAsTouched();

    this.snackBar.open('Please select Party Name', 'Close', {
      duration: 2000
    });

    setTimeout(() => {
      this.focusNextRegd(this.accountSelect);
    }, 200);

    return;
  }
}

onPartySearchKeyDown(event: KeyboardEvent): void {

  if (event.key !== 'ArrowLeft') {
    return;
  }

  event.preventDefault();
  event.stopPropagation();

  // Close Party dropdown
  this.accountSelect.close();

  // Go to Invoice Date
  setTimeout(() => {
    this.invoiceDateInput?.nativeElement.focus();

    const input = this.invoiceDateInput?.nativeElement;

    if (input) {
      const length = input.value?.length || 0;
      input.setSelectionRange(length, length);
    }
  }, 100);
}
onShipToKeyDown(event: KeyboardEvent): void {

  if (event.key !== 'ArrowLeft') {
    return;
  }

  event.preventDefault();
  event.stopPropagation();

  setTimeout(() => {
    this.accountSelect.focus();
  }, 0);
}

onTaxClosed(select: MatSelect, index: number) {

  const value =
    this.saleInvoiceDetails
      .at(index)
      .get('taxableValueId')
      ?.value;

  if (value) {

    setTimeout(() => {

      this.focusNextRegd(select);

    }, 100);

  }

}



handleMatSelectEnter(select: MatSelect, controlName: string) {

  const value = this.addEditForm.get(controlName)?.value;

  event?.preventDefault();

  if (select.panelOpen) {
    return;
  }

  // Value exists (including 0)
  if (value !== null && value !== undefined && value !== '') {
    this.focusNextRegd(select);
  } else {
    select.open();
  }
}

handleMatSelectEnterIndex(
   event: any,
  select: MatSelect,
  i: number
) {
  event.preventDefault();
  event.stopPropagation();

  if (select.panelOpen) {
    return;
  }

  const value = this.saleInvoiceDetails.at(i).get('itemId')?.value;

  if (!value || value === 0) {
    select.open();
    return;
  }

  this.focusNextRegd(select);
}

onHeadingKeyDown(event: KeyboardEvent) {
  const headingId = this.addEditForm.get('invoiceHeadingInt')?.value;

  if (event.key === 'Tab' && !headingId) {
    event.preventDefault(); // stop moving forward
    this.addEditForm.get('invoiceHeadingInt')?.markAsTouched();
    alert('Please select Invoice Heading');
  }
}

@HostListener('document:keydown', ['$event'])
handleKeyboardShortcuts(event: KeyboardEvent) {

  const activeElement = document.activeElement;

  if (event.altKey && event.key.toLowerCase() === 'c') {

    // // Account
    // if (activeElement === this.accountSelect?.nativeElement) {
    //   event.preventDefault();
    //   this.openAccountMaster();
    //   return;
    // }

        if (event.altKey && event.key.toLowerCase() === 'c') {
     if (
      activeElement === this.accountSelect?._elementRef.nativeElement ||
      this.accountSelect?.focused
  ) {
    event.preventDefault();
    this.openAccountMaster();
  }
  }
    
    if (activeElement === this.accountShipTo?.nativeElement) {
      event.preventDefault();
      this.openAccountMaster();
      return;
    }
   const isTransportFocused = this.slectTransport?.some(
  (el) => el.nativeElement === activeElement
);

if (isTransportFocused) {
  event.preventDefault();
  this.openTransport();
  return;
}

    if (activeElement === this.invoiceHeading?.nativeElement) {
      event.preventDefault();
      this.openInvouveHeadingMaster();
      return;
    }

    // ✅ Check ALL item selects
    const isItemFocused = this.slectItem?.some(
      (el) => el.nativeElement === activeElement
    );

    if (isItemFocused) {
      event.preventDefault();
      this.openItemMaster();
      return;
    }


       // ✅ Check ALL item selects
    const isUnitFocused = this.unit?.some(
      (el) => el.nativeElement === activeElement
    );

    if (isUnitFocused) {
      event.preventDefault();
      this.addUnitShorcut()
      return;
    }
      // ✅ Check ALL item selects
    const isTaxFocused = this.slectTax?.some(
      (el) => el.nativeElement === activeElement
    );

    if (isTaxFocused) {
      event.preventDefault();
      this.openTaxTable();
      return;
    }
    
  }
  

  
 if (event.altKey && event.key.toLowerCase() === 'f') {
    event.preventDefault();
    this.showTransportManual = !this.showTransportManual;

    // Optional: clear or focus input when shown
    if (this.showTransportManual) {
      setTimeout(() => {
        this.transportManualInput?.nativeElement.focus();
      }, 0);
    }
  }


   if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'x') {
    event.preventDefault();

    if (this.currentRow > 0) {
      this.removeInvoiceDetailRow(this.currentRow);
    }
  }
  
}

  

onItemSearchKeyDown(event: KeyboardEvent): void {

  if (event.key !== 'ArrowLeft') {
    return;
  }

  event.preventDefault();
  event.stopImmediatePropagation();
  event.stopPropagation();

  const searchInput = event.target as HTMLElement;

  // Mark this as BACK navigation
  this.itemArrowLeftBack = true;

  this.onLeftArrowBack(event, searchInput);
}

onItemKeyDown(
  event: KeyboardEvent,
  index: number,
  itemSelect: MatSelect
): void {

  const itemControl =
    this.saleInvoiceDetails.at(index).get('itemId');

  if (!itemControl) {
    return;
  }

  // =====================================================
  // ENTER / TAB -> VALIDATION
  // =====================================================

  if (
    (event.key === 'Enter' || event.key === 'Tab') &&
    (!itemControl.value || itemControl.value == 0)
  ) {

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    itemControl.markAsTouched();

    itemControl.setErrors({
      ...(itemControl.errors || {}),
      required: true
    });

    this.snackBar.open(
      'Please select Item',
      'Close',
      {
        duration: 2000
      }
    );

    setTimeout(() => {

      const itemArray =
        this.itemSelects?.toArray();

      const itemRef =
        itemArray?.[index];

      if (itemRef?.nativeElement) {
        itemRef.nativeElement.focus();
      }

    }, 0);

    return;
  }
}
ngAfterViewInit(): void {

  document.addEventListener(
    'keydown',
    this.handleItemArrowLeft,
    true
  );
}
handleItemArrowLeft = (event: Event): void => {

  const keyboardEvent = event as KeyboardEvent;

  // =====================================================
  // ONLY ARROW LEFT
  // =====================================================

  if (keyboardEvent.key !== 'ArrowLeft') {
    return;
  }

  // =====================================================
  // CURRENT ACTIVE ELEMENT
  // =====================================================

  const active =
    document.activeElement as HTMLElement | null;

  if (!active) {
    return;
  }


  // =====================================================
  // =====================================================
  // TAX SELECT
  // =====================================================
  // =====================================================

  let taxSelect: HTMLElement | null = null;

  if (
    active.tagName.toLowerCase() === 'mat-select' &&
    active.getAttribute('formcontrolname') === 'taxableValueId'
  ) {

    taxSelect = active;

  } else {

    taxSelect =
      active.closest(
        'mat-select[formcontrolname="taxableValueId"]'
      ) as HTMLElement | null;
  }


  // =====================================================
  // TAX FOUND
  // =====================================================

  if (taxSelect) {

    const row =
      taxSelect.closest('tr') as HTMLElement | null;

    if (!row) {
      return;
    }

    const rows =
      Array.from(
        document.querySelectorAll(
          'tbody[formArrayName="saleInvoiceDetails"] tr'
        )
      );

    const index =
      rows.indexOf(row);

    if (index < 0) {
      return;
    }

    console.log(
      'ARROW LEFT -> TAX:',
      index
    );

    // ===================================================
    // STOP MAT-SELECT
    // ===================================================

    keyboardEvent.preventDefault();
    keyboardEvent.stopPropagation();
    keyboardEvent.stopImmediatePropagation();

    // ===================================================
    // GO BACK FROM TAX
    // ===================================================

    setTimeout(() => {

      this.goBackFromTax(index);

    }, 0);

    return;
  }


  // =====================================================
  // =====================================================
  // ITEM SELECT
  // =====================================================
  // =====================================================

  let itemSelect: HTMLElement | null = null;

  if (
    active.tagName.toLowerCase() === 'mat-select' &&
    active.id.startsWith('itemSelect')
  ) {

    itemSelect = active;

  } else {

    itemSelect =
      active.closest(
        'mat-select[id^="itemSelect"]'
      ) as HTMLElement | null;
  }


  // =====================================================
  // NOT ITEM
  // =====================================================

  if (!itemSelect) {
    return;
  }


  // =====================================================
  // GET ITEM ROW INDEX
  // =====================================================

  const id =
    itemSelect.getAttribute('id') || '';

  const index =
    Number(
      id.replace('itemSelect', '')
    );

  if (isNaN(index)) {
    return;
  }


  console.log(
    'ARROW LEFT -> ITEM:',
    index
  );


  // =====================================================
  // STOP MAT-SELECT
  // =====================================================

  keyboardEvent.preventDefault();
  keyboardEvent.stopPropagation();
  keyboardEvent.stopImmediatePropagation();


  // =====================================================
  // MOVE BACK
  // =====================================================

  setTimeout(() => {

    // ===================================================
    // FIRST ROW -> SHIPPING BILL NO
    // ===================================================

    if (index === 0) {

      const shippingBillNo =
        document.getElementById(
          'shippingBillNo'
        ) as HTMLInputElement | null;

      if (shippingBillNo) {

        shippingBillNo.focus();

        try {

          const length =
            shippingBillNo.value?.length || 0;

          shippingBillNo.setSelectionRange(
            length,
            length
          );

        } catch {
          // Ignore
        }
      }

      return;
    }


    // ===================================================
    // ROW 1+ -> PREVIOUS ROW ADD BUTTON
    // ===================================================

    const previousAddButton =
      document.getElementById(
        `addRowBtn${index - 1}`
      ) as HTMLButtonElement | null;

    if (previousAddButton) {

      previousAddButton.focus();

    } else {

      console.warn(
        'Previous add button not found:',
        `addRowBtn${index - 1}`
      );
    }

  }, 0);
};

onTaxDown(event: KeyboardEvent, index: number) {
  const itemControl = this.saleInvoiceDetails
    .at(index)
    .get('taxableValueId');

  if (event.key === 'Tab' && (!itemControl?.value || itemControl.value == 0)) {
    event.preventDefault(); // stop tab
    itemControl?.markAsTouched();
    alert('Please select Sale Tax');
  }
}





loadInitialData(): void {
  this.showSpiner = true;

  Promise.all([
    this.getSaleHeading(),
    this.getAllAccountData(),
    this.getAllShareTo(),
    this.getAllItemData(),
    this.getAllTaxTableData(),
    this.getScreenManagement(),
    this.getAllTransportData(),
    this.getAllUnit(),
   
  ])
  .then(() => {

    if (this.categoryId) {

      // ✅ EDIT MODE
      this.updateData();

    } else {

      // ✅ ADD MODE
      this.getInvoiceHeading();

    }

  })
  .finally(() => {
    this.showSpiner = false;
    this.cdr.detectChanges();
  });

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
togglePopup() {
  this.isPopupOpen = !this.isPopupOpen;

  // Disable / enable all controls inside popup
  const popupControls = [
    'orderNo','vehicle','formNo','weight','creditDays','packingNo','docuThru','station',
    'rgpNo','dated','freight','packages','pvtMark','dueDate','ecomGSTIN','ewayNo',
    'shBNo','shipDate','shipPartNo','portLoading','portDischarge','finalDestination'
  ];

  popupControls.forEach(ctrlName => {
    const ctrl = this.addEditForm.get(ctrlName);
    if (ctrl) {
      if (this.isPopupOpen) {
        ctrl.enable();
      } else {
        ctrl.disable(); // ❌ disables tab & typing
      }
    }
  });
}


onHeadingSelect(event: any): void {

  // MatSelect selectionChange uses event.value
  // Native select change uses event.target.value
  const headingId = Number(event?.value ?? event?.target?.value);

  console.log('Selected Heading ID:', headingId);
  console.log('Original Heading ID:', this.originalInvoiceHeadingId);
  console.log('Original Invoice No:', this.originalInvoiceNo);
  console.log('Edit Mode:', this.isEditMode);

  if (!headingId) return;

  // Get Sale Heading Permission
  this.http.getAllDataId(
    ApiUrl.getSaleHeading,
    headingId
  ).subscribe({
    next: (res: any) => {

      console.log('Heading API Response:', res);

      if (res?.success && res.data) {

        this.headingPermission = res.data.permission;

        console.log('Permission:', this.headingPermission);

        // Permission 2 = Manual Invoice Number
        if (String(this.headingPermission) === '2') {
          setTimeout(() => {
            this.invoiceNoInput?.nativeElement.focus();
          }, 100);
        }
      }

      this.showSpiner = false;
      this.cdr.detectChanges();
    },

    error: (err: any) => {

      console.error('Heading API Error:', err);

      this.showSpiner = false;
      this.cdr.detectChanges();
    }
  });

  // Edit Mode + Same Heading ID
  if (
    this.isEditMode &&
    headingId === Number(this.originalInvoiceHeadingId)
  ) {

    this.addEditForm.patchValue({
      invoiceNo: this.originalInvoiceNo
    }, { emitEvent: false });

    console.log(
      'Original Invoice No Restored:',
      this.originalInvoiceNo
    );

    return;
  }

  // Add Mode OR Edit Mode with Changed Heading
  this.getNextInvoiceNumber(headingId);
}




getSaleHeading() {
   return this.http.getAllDataId(ApiUrl.listSaleHeading, this.companyId)
    .toPromise()
    .then((res: any) => {
      this.listOfSaleHeadingData = res?.data || [];
    });
}

getNextInvoiceNumber(headingId: number) {
  if (!headingId) return;

  const heading = this.listOfSaleHeadingData.find(
    x => Number(x.id) === Number(headingId)
  );
  if (!heading) return;

  const startFrom = Number(heading.numberStartFrom);
  const prefix = heading?.prefix?.trim() || '';
  const suffix = heading?.suffix?.trim() || '';   // ✅ add this

  this.http
    .getNextInvoiceNo(this.companyId, headingId, startFrom, prefix, suffix)
    .subscribe({
      next: res => {
        const nextNo = res.nextInvoiceNo?.toString();
        if (nextNo) {
          this.addEditForm.patchValue(
            { invoiceNo: nextNo },
            { emitEvent: false }
          );
        }
      },
      error: err => console.error('Error fetching next invoice:', err)
    });
}









getSaleShortCode(typeOfSale: string): string {
  if (!typeOfSale) return '';

  return typeOfSale
    .split(' ')
    .map(w => w.charAt(0))
    .join('')
    .substring(0, 2)
    .toUpperCase();
}
formatDateInput(event: Event): void {

  const input =
    event.target as HTMLInputElement;

  const rawValue =
    input.value.trim();


  // Existing formatted date edit करने दें
  if (rawValue.includes('-')) {

    const cleaned =
      rawValue
        .replace(/[^\d-]/g, '')
        .substring(0, 10);

    input.value = cleaned;

    this.updateFormControl(
      input,
      cleaned
    );

    return;
  }


  const digits =
    rawValue
      .replace(/\D/g, '')
      .substring(0, 8);


  // ==========================================
  // 8 DIGITS: DDMMYYYY
  // Example: 04042026 → 04-04-2026
  // ==========================================

  if (digits.length === 8) {

    const day =
      digits.substring(0, 2);

    const month =
      digits.substring(2, 4);

    const year =
      digits.substring(4, 8);

    const formatted =
      `${day}-${month}-${year}`;

    input.value = formatted;

    this.updateFormControl(
      input,
      formatted
    );

    return;
  }


  // ==========================================
  // 6 DIGITS: DMYYYY
  // Example: 442026 → 04-04-2026
  // ==========================================

  if (digits.length === 6) {

    const day =
      digits.substring(0, 1);

    const month =
      digits.substring(1, 2);

    const year =
      digits.substring(2, 6);

    /*
      04042026 type करते समय पहले 6 digits
      "040420" होंगे। Year 0420 invalid है,
      इसलिए उस समय format नहीं होगा।
    */
    if (Number(year) >= 1900) {

      const formatted =
        `${day.padStart(2, '0')}-` +
        `${month.padStart(2, '0')}-` +
        `${year}`;

      input.value = formatted;

      this.updateFormControl(
        input,
        formatted
      );

      return;
    }
  }


  // अधूरी value को वैसा ही रहने दें
  input.value = digits;

  this.updateFormControl(
    input,
    digits
  );
}
validateDateInput(event: Event): void {

  const input =
    event.target as HTMLInputElement;

  const value =
    input.value.trim();

  // Empty रहने देना हो तो
  if (!value) {
    this.updateFormControl(input, '');
    return;
  }

  const match =
    value.match(
      /^(\d{2})-(\d{2})-(\d{4})$/
    );

  if (!match) {
    this.setTodayDate(input);
    return;
  }

  const day =
    Number(match[1]);

  const month =
    Number(match[2]);

  const year =
    Number(match[3]);

  if (!this.isValidDate(day, month, year)) {
    this.setTodayDate(input);
    return;
  }


  const formatted =
    `${String(day).padStart(2, '0')}-` +
    `${String(month).padStart(2, '0')}-` +
    `${year}`;

  input.value = formatted;

  this.updateFormControl(
    input,
    formatted
  );
}
private isValidDate(
  day: number,
  month: number,
  year: number
): boolean {

  if (
    year < 1900 ||
    month < 1 ||
    month > 12 ||
    day < 1
  ) {
    return false;
  }

  const daysInMonth =
    new Date(year, month, 0).getDate();

  return day <= daysInMonth;
}
private setTodayDate(
  input: HTMLInputElement
): void {

  const today =
    new Date();

  const formatted =
    `${String(today.getDate()).padStart(2, '0')}-` +
    `${String(today.getMonth() + 1).padStart(2, '0')}-` +
    `${today.getFullYear()}`;

  input.value = formatted;

  this.updateFormControl(
    input,
    formatted
  );
}
private updateFormControl(input: HTMLInputElement, value: string) {
  const controlName = input.getAttribute('formControlName');
  if (controlName) {
    this.addEditForm.get(controlName)?.setValue(value);
  }
}






updateOtherChargeValidation(
  valueControlName: string,
  chargeControlName: string,
  val: number
) {
  const chargeControl = this.addEditForm.get(chargeControlName);
  if (!chargeControl) return;

  val = Number(val); // 🔥 ensure number

  if (val === 0) {
    // ❌ ONLY disable for 0
    chargeControl.setValue(0, { emitEvent: false });
    chargeControl.clearValidators();
    chargeControl.disable({ emitEvent: false });

  } else if (val > 0) {
    // ✅ positive → enable + required
    chargeControl.enable({ emitEvent: false });
    chargeControl.setValidators([Validators.required, this.notZeroValidator]);

  } else {
    // ✅ negative → enable only (NO validation)
    chargeControl.enable({ emitEvent: false });
    chargeControl.clearValidators();
  }

  chargeControl.updateValueAndValidity({ emitEvent: false });
}


// Custom validator to ensure select is not zero
notZeroValidator(control: any) {
  return control.value && control.value != 0 ? null : { required: true };
}

getTabIndexBasedOnValue(): number {
  const value = Number(this.addEditForm.get('value')?.value);
 return value === 0 ? -1 : 0;
}
getTabIndexBasedOnValue1(): number {
  const value = Number(this.addEditForm.get('value1')?.value);
  return value === 0 ? -1 : 0;
}




 getScreenManagement(): void {
  this.http
    .getAllDataId(ApiUrl.listOfScreenManagement, this.companyId)
    .subscribe((res: any) => {
      if (res?.success && res?.data?.length) {
        this.screenConfig = res.data[0]; // 👈 important
        this.applySaleScreenConfig();
      }

      this.cdr.detectChanges();
    });
}
applySaleScreenConfig(): void {

  const cfg = this.screenConfig;

  // ==========================================
  // SALE INVOICE DETAIL ROW SETTINGS
  // ==========================================

  this.saleInvoiceDetails.controls.forEach(row => {

    this.toggle(row, 'barcode', cfg?.barcodeSale);

    this.toggle(row, 'hsn', cfg?.hsnsale);

    this.toggle(row, 'mRate', cfg?.mRateSale);

    this.toggle(row, 'discPer', cfg?.discPercentSale);

    this.toggle(row, 'discAmt', cfg?.discountSale);

    // this.toggle(row, 'remarks', cfg?.remarksSale);

    this.toggle(
      row,
      'showMoreDetailsSale',
      cfg?.showMoreDetailsSale
    );

    this.toggle(row, 'art', cfg?.artSale);

    this.toggle(row, 'size', cfg?.sizeSale);

    this.toggle(row, 'color', cfg?.colorSale);

    this.toggle(row, 'pack1', cfg?.pack1Sale);

    this.toggle(row, 'pack2', cfg?.pack2Sale);

  });


  // ==========================================
  // BILL DETAILS
  // These controls belong to addEditForm
  // ==========================================

  const billControls = [
    'billNo',
    'billDate',
    'billAmount',
    'billTaxAmount',
    'billFreight',
    'advance'
  ];

  billControls.forEach(controlName => {

    const control = this.addEditForm.get(controlName);

    if (!control) {
      return;
    }

    if (cfg?.billDetailsSale === false) {

      // FALSE → DISABLE
      control.disable({ emitEvent: false });

    } else {

      // TRUE → ENABLE
      control.enable({ emitEvent: false });

    }

  });
}
canSelectItem(item: any): boolean {
  // Setting ON → allow negative/zero stock
  if (this.screenConfig?.saleOfNegativeStock === true) {
    return true;
  }

  // Setting OFF/null/0 → don't allow zero or negative stock
  return (+item.closingQty || 0) > 0;
}
private toggle(row: any, controlName: string, enabled: boolean) {
  const ctrl = row.get(controlName);
  if (!ctrl) return;

  enabled
    ? ctrl.enable({ emitEvent: false })
    : ctrl.disable({ emitEvent: false });
}




getAllAccountData() {
  this.http
    .getAllDataId(ApiUrl.listOfAccount, this.companyId)
    .subscribe((res: any) => {

      if (!res || !Array.isArray(res.data)) {
        this.listOfAllAccount = [];
        return;
      }

      const filtered = res.data
        .filter((x: any) =>
          (x.companyId === 0 || x.companyId === this.companyId) &&
          (x.groupName === 'SUNDRY DEBTORS' ||
           x.groupName === 'SUNDRY CREDITORS')
        )
        .sort((a: any, b: any) =>
          a.accountName.localeCompare(b.accountName)
        );

      this.originalList = filtered;
      this.listOfAllAccount = [...filtered];
      this.filteredLists['party'] = [...this.listOfAllAccount];
      this.filteredAccounts = [...filtered];

// Search filter
this.partySearchControl.valueChanges.subscribe((value: any) => {

  const search = (value || '').toLowerCase();

  this.filteredAccounts = this.listOfAllAccount.filter((x: any) =>
    x.accountName?.toLowerCase().includes(search) ||
    x.cityName?.toLowerCase().includes(search)
  );

});

        // 🔹 OTHER CHARGE LIST
      this.otherValueAccount = res.data
        .filter((x: any) =>
          (x.companyId === 0 || x.companyId === this.companyId) &&
          x.groupName === '	DIRECT EXPENSES'||
           x.groupName === 'INDIRECT EXPENSES'||
            x.groupName === 'MFG. EXPENSES'
        )
        .sort((a: any, b: any) =>
          a.accountName.localeCompare(b.accountName)
        );
 // ✅ NOW subscribe (after data loaded)
      this.addEditForm.get('accountId')?.valueChanges.subscribe(id => {

        const account = this.listOfAllAccount.find(x => x.id == id);
        

        if (account) {
          this.addEditForm.patchValue({
            transport: account.transportId || 0
          }, { emitEvent: false });
        }

      });
      this.cdr.detectChanges();
    });
}


onAccountSelect(event: any) {

  const selectedText = event.option.value;

  const selectedAccount =
    this.listOfAllAccount.find((x: any) =>
      `${x.accountName} - ${x.cityName}` === selectedText
    );

  if (selectedAccount) {

    this.addEditForm.patchValue({
      accountId: selectedAccount.id
    });

    this.onAccountChange({
      target: { value: selectedAccount.id }
    });
  }
}



getAllShareTo() {
  this.http
    .getAllDataId(ApiUrl.listOfAccount,this.companyId)
    .subscribe((res: any) => {

      if (!res || !Array.isArray(res.data)) {
        this.listOfShareTo = [];
        return;
      }

      const filtered = res.data
        .filter((x: any) =>
          (x.companyId === 0 || x.companyId === this.companyId) &&
          (x.groupName === 'SUNDRY DEBTORS' ||
           x.groupName === 'SUNDRY CREDITORS')
        )
        .sort((a: any, b: any) =>
          a.accountName.localeCompare(b.accountName)
        );

      this.originalList = filtered;
      this.listOfShareTo = [...filtered];

      this.cdr.detectChanges();
    });
}

getAllTransportData() {
  this.http
    .getAndEditById(ApiUrl.getAndEdit,this.companyId)
    .subscribe((res: any) => {

      if (!res || !Array.isArray(res.data)) {
        this.listOfTransport = [];
        return;
      }

      const filtered = res.data.filter(
        (x: any) => x.companyId === 0 || x.companyId === this.companyId
      );

      this.originalList = filtered.sort((a: any, b: any) =>
        a.name.localeCompare(b.name)
      );

      this.listOfTransport = [...this.originalList];
      this.cdr.detectChanges();
    });
}


getAllItemData() {
  this.http
    .getAllDataId(ApiUrl.listOfItemMaster, this.companyId)
    .subscribe((res: any) => {

      if (!res || !Array.isArray(res.data)) {
        this.listOfAllItem = [];
        return;
      }

      const filtered = res.data.filter(
        (x: any) => x.companyId === 0 || x.companyId === this.companyId
      );

      this.originalList = filtered.sort((a: any, b: any) =>
        a.itemName.localeCompare(b.itemName)
      );

      this.listOfAllItem = [...this.originalList];
      this.saleInvoiceDetails.controls.forEach((_, index) => {

  this.filteredItems[index] = [...this.listOfAllItem];

});
      // initialize filtered items for rows
      this.saleInvoiceDetails.controls.forEach(
        (_, index) => {
          this.filteredItems[index] =
            [...this.listOfAllItem];
            
        }
        
      );

      

      this.cdr.detectChanges();
  
    });
}
searchItem(event: any, index: number) {

  const value =
    (event.target.value || '').toLowerCase();

  this.filteredItems[index] =
    this.listOfAllItem.filter((x: any) =>
      x.itemName?.toLowerCase()
        .includes(value)
    );
}

onItemSelect(itemId: number, index: number) {

  const row =
    this.saleInvoiceDetails.at(index);

  row.get('itemId')
    ?.setValue(itemId);

  this.onItemChange(index);
}

focusNextInput(i: number) {
  setTimeout(() => {
    const next = document.querySelectorAll('input,select,textarea')[i + 1] as HTMLElement;
    next?.focus();
  }, 100);
}
getAllUnit() {
  this.http
    .getAllDataId(ApiUrl.listOfUnitMaster, this.companyId)
    .subscribe((res: any) => {

      if (!res || !Array.isArray(res.data)) {
        this.listOfUnit = [];
       
        return;
      }

      const filtered = res.data.filter(
        (x: any) => x.companyId === 0 || x.companyId === this.companyId
      );

      this.originalList = filtered.sort((a: any, b: any) =>
        a.unitName.localeCompare(b.unitName)
      );

      this.listOfUnit = [...this.originalList];
       console.log(this.listOfUnit)
      this.cdr.detectChanges();
    });
}

getUnitDecimal(unitId: number): number {
  const unit = this.listOfUnit.find(
    (x: any) => Number(x.id) === Number(unitId)
  );

  return Number(unit?.decimal ?? 0);
}



onAccountChange(event: any) {
  console.log(event.value);

  const accountId = event.value;
  const selectedAccount = this.listOfAllAccount.find(
    (x: any) => x.id === accountId
  );

  if (selectedAccount) {

    const transportId = selectedAccount.transportId || 0;

    this.addEditForm.patchValue({
      transport: transportId
    });

  }

}
getHighlightedParts(text: string) {
  const search = (this.searchCtrl.value || '').trim();

  if (!search) {
    return {
      before: text,
      match: '',
      after: ''
    };
  }

  const index = text.toLowerCase().indexOf(search.toLowerCase());

  if (index === -1) {
    return {
      before: text,
      match: '',
      after: ''
    };
  }

  return {
    before: text.substring(0, index),
    match: text.substring(index, index + search.length),
    after: text.substring(index + search.length)
  };
}

getHighlightedPartsItems(text: string, search: string) {
  search = (search || '').trim();

  if (!search) {
    return {
      before: text,
      match: '',
      after: ''
    };
  }

  const index = text.toLowerCase().indexOf(search.toLowerCase());

  if (index === -1) {
    return {
      before: text,
      match: '',
      after: ''
    };
  }

  return {
    before: text.substring(0, index),
    match: text.substring(index, index + search.length),
    after: text.substring(index + search.length)
  };
}
onItemOptionClick(event: MouseEvent, item: any, index: number): void {

  if (!this.canSelectItem(item)) {
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }

  // canSelectItem = true
  // normal selection hone do
}

// onItemChange(index: number) {

//   const row = this.saleInvoiceDetails.at(index) as FormGroup;

//   const itemId = Number(row.get('itemId')?.value);

//   if (!itemId) {
//     return;
//   }

//   const selectedItem = this.listOfAllItem.find(
//     x => Number(x.itemId) === itemId
//   );

//   if (!selectedItem) {
//     return;
//   }


//   // =====================================================
//   // GET ITEM TAX
//   // =====================================================

//   const taxId =
//     Number(selectedItem.cgstSgstSale) > 0
//       ? Number(selectedItem.cgstSgstSale)
//       : Number(selectedItem.igstSaleName) > 0
//         ? Number(selectedItem.igstSaleName)
//         : null;


//   // =====================================================
//   // TAX LIST
//   // =====================================================

//   this.filteredTaxes[index] = [
//     ...this.listOfTaxTableData
//   ];


//   // =====================================================
//   // SET ITEM DETAILS
//   // =====================================================

//   row.patchValue({

//     barcode: selectedItem.itemBarCodeOrPartNo || '',

//     hsn: selectedItem.hsn || '',

//     rate: Number(selectedItem.saleRate) || 0,

//     mRate: Number(selectedItem.mrpRate) || 0,

//     taxPercent: Number(selectedItem.taxRate) || 0,

//     unit: selectedItem.unitInt || 0

//   }, {
//     emitEvent: false
//   });


//   // =====================================================
//   // SET ITEM TAX
//   // =====================================================

//   row.get('taxableValueId')?.setValue(
//     taxId,
//     {
//       emitEvent: false
//     }
//   );


//   // =====================================================
//   // FORMAT QTY
//   // =====================================================

//   this.formatQty(index);


//   // =====================================================
//   // TAX CALCULATION
//   // =====================================================
//   // If item already contains tax,
//   // calculate tax immediately.
//   //
//   // If item has NO tax, do nothing here.
//   // User can select tax manually from mat-select,
//   // which calls onTaxChange().
//   // =====================================================

//   if (taxId !== null && taxId > 0) {

//     this.onTaxChange(index);

//   }


//   // =====================================================
//   // ROW TOTAL
//   // =====================================================
//   // Do NOT call onRowTotalBlur() here.
//   //
//   // Calling it here can cause:
//   // onTaxChange()
//   //      +
//   // onRowTotalBlur()
//   //      +
//   // recalculateTax()
//   //
//   // resulting in duplicate tax calculation.
//   // =====================================================
// }
onItemChange(index: number) {

  const row = this.saleInvoiceDetails.at(index) as FormGroup;
  const itemId = row.get('itemId')?.value;

  if (!itemId) return;

  const selectedItem = this.listOfAllItem.find(
    x => x.itemId === Number(itemId)
  );

  if (!selectedItem) return;

  // ==========================================
  // PREVENT SELECTION OF RESTRICTED ITEM
  // ==========================================
  if (!this.canSelectItem(selectedItem)) {

    // Previous item/value ko clear kar do
    row.patchValue({
      itemId: null
    }, { emitEvent: false });

    return;
  }

  // ==========================================
  // TAX
  // ==========================================

  const taxId =
    selectedItem.cgstSgstSale > 0
      ? Number(selectedItem.cgstSgstSale)
      : selectedItem.igstSaleName > 0
        ? Number(selectedItem.igstSaleName)
        : null;

  this.filteredTaxes[index] = [...this.listOfTaxTableData];

  // ==========================================
  // ITEM DETAILS
  // ==========================================

  row.patchValue({
    barcode: selectedItem.itemBarCodeOrPartNo || '',
    hsn: selectedItem.hsn || '',
    rate: Number(selectedItem.saleRate || 0).toFixed(2),
    mRate: selectedItem.mrpRate || 0,
    taxPercent: selectedItem.taxRate || 0,
    unit: selectedItem.unitInt || 0
  });

  // ==========================================
  // TAX CHANGE
  // ==========================================

  setTimeout(() => {

    row.get('taxableValueId')?.setValue(taxId);

    this.cdr.detectChanges();

    this.onTaxChange(index);

  }, 0);

  // ==========================================
  // QTY FORMAT
  // ==========================================

  this.formatQty(index);

  this.onTaxChange(index);

  // ==========================================
  // ROW TOTAL
  // ==========================================

  setTimeout(() => {
    this.onRowTotalBlur(index);
  }, 0);
}
formatQty(index: number) {
  const row = this.saleInvoiceDetails.at(index) as FormGroup;

  const qtyControl = row.get('qty');
  const qty = Number(qtyControl?.value || 0);

  const unitId = row.get('unit')?.value;

  // find selected unit
  const unit = this.listOfUnit.find(
    (x: any) => Number(x.id) === Number(unitId)
  );

  const decimalPlaces = Number(unit?.decimal ?? 0);

  // auto format qty
  qtyControl?.setValue(
    qty.toFixed(decimalPlaces),
    { emitEvent: false }
  );
}
onQtyBlur(index: number) {
  const row = this.saleInvoiceDetails.at(index) as FormGroup;

  const qtyControl = row.get('qty');
  const unitId = row.get('unit')?.value;

  if (!qtyControl || !unitId) return;

  // find selected unit
  const selectedUnit = this.listOfUnit.find(
    (x: any) => Number(x.id) === Number(unitId)
  );

  const decimalPlaces = Number(selectedUnit?.decimal ?? 0);

  // convert qty to number
  const qty = parseFloat(qtyControl.value || 0);

  // format according to decimal
  qtyControl.setValue(
    qty.toFixed(decimalPlaces),
    { emitEvent: false }
  );
}


getAllTaxTableData(): Promise<void> {
  return new Promise((resolve, reject) => {

    this.http
      .getAllDataId(ApiUrl.listOfTaxTable, this.companyId)
      .subscribe({
        next: (res: any) => {

          if (!res || !Array.isArray(res.data)) {
            this.listOfTaxTableData = [];
            this.originalList = [];
            resolve();
            return;
          }

          const filtered = res.data.filter(
            (x: any) =>
              Number(x.companyId) === 0 ||
              Number(x.companyId) === Number(this.companyId)
          );

          this.originalList = filtered.sort(
            (a: any, b: any) =>
              (a.salePurcAccountName ?? '').localeCompare(
                b.salePurcAccountName ?? ''
              )
          );

          this.listOfTaxTableData = [...this.originalList];

          console.log(
            '✅ Tax table loaded:',
            this.listOfTaxTableData
          );

          this.cdr.detectChanges();

          // ✅ Tell Promise.all() that tax data is ready
          resolve();
        },

        error: (error) => {
          console.error('❌ Error loading tax table:', error);
          reject(error);
        }
      });

  });
}

isLoading = false;
updateData(): void {



  this.http
    .getAllDataIdSale(ApiUrl.getSaleDataForUpdate, this.categoryId)
    .subscribe((d: any) => {

      console.log('API DATA:', d);

      if (!d) {
        console.warn('No data received');
        return;
      }

      // Only parse if string response
      if (typeof d === 'string') {
        try {
          d = JSON.parse(d);
        } catch (err) {
          console.error('JSON parse failed:', err);
          return;
        }
      }

      // saleInvoiceDetails may come as string after SQL JSON_QUERY
      if (typeof d.saleInvoiceDetails === 'string') {
        try {
          d.saleInvoiceDetails = JSON.parse(d.saleInvoiceDetails);
        } catch (err) {
          console.error('saleInvoiceDetails parse failed:', err);
          d.saleInvoiceDetails = [];
        }
      }

      console.log('PARSED DATA:', d);
         this.originalInvoiceHeadingId = Number(d.InvoiceHeadingInt);

   this.originalInvoiceNo = d.InvoiceNo?.toString() || '';

console.log('Original Heading ID:', this.originalInvoiceHeadingId);
console.log('Original Invoice No:', this.originalInvoiceNo);
      /* ===== PATCH HEADER ===== */
      this.addEditForm.patchValue({
        saleInvoiceId: d.SaleInvoiceId,
        invoiceHeading: d.InvoiceHeading,
        invoiceHeadingInt: d.InvoiceHeadingInt,
        companyId: d.CompanyId,
        invoiceNo: d.InvoiceNo ?? '',
        shipTo: d.ShipTo ?? '',
        accountId: d.AccountId,

        invoiceDate: d.InvoiceDate ? this.safeDate(d.InvoiceDate) : '',
        claimDate: new Date(),
        dueDate: this.safeDate(d.DueDate),
        shipDate: this.safeDate(d.ShipDate),
        dated: this.safeDate(d.Dated),

      
        transport: d.Transport,
        TransportNameManual: d.TransportNameManual,
        shippingBillNo: d.ShippingBillNo,
        grNo: d.GRNo,
        orderNo: d.OrderNo,
        vehicle: d.Vehicle,
        formNo: d.FormNo,
        weight: d.Weight,
        creditDays: d.CreditDays,
        packingNo: d.PackingNo,
        docuThru: d.DocuThru,
        station: d.Station,
        rgpNo: d.RGPNo,

        freight: d.Freight,
        packages: d.Packages,
        pvtMark: d.PvtMark,

        ecomGSTIN: d.EcomGSTIN,
        ewayNo: d.EwayNo,
        shBNo: d.ShBNo,
        shipPartNo: d.ShipPartNo,
        portLoading: d.PortLoading,
        portDischarge: d.PortDischarge,
        finalDestination: d.FinalDestination,

        subTotal: d.SubTotal,
        roundAndTotal: d.RoundAndTotal,
        taxableSale: d.TaxableSale,

        centralGst: d.CentralGst,
        localGst: d.LocalGst,
        tcs: d.Tcs,

        swachBharat: d.SwachBharat,

        otherCharge: d.OtherCharge,
        value: d.Value,
        otherCharge1: d.OtherCharge1,
        value1: d.Value1,
        extraAmount: d.ExtraAmount,
        billNo:d.BillNo,
        billDate:d.BillDate,
        billAmount:d.BillAmount,
        billTaxAmount:d.BillTaxAmount,
        billFreight:d.BillFreight,
        advance:d.Advance,

        entrBy: d.EntrBy,
        entryDate: this.safeDate(d.EntryDate)

      }, { emitEvent: false });

      /* Transport manual */
      this.showTransportManual =
        !d.Transport || d.Transport === 0;

      if (this.showTransportManual) {
        setTimeout(() => {
          this.transportManualInput?.nativeElement.focus();
        }, 0);
      }

      /* ===== PATCH DETAILS ===== */
      this.saleInvoiceDetails.clear();
this.itemSearchCtrls = {};
this.filteredItems = {};
      (d.saleInvoiceDetails || []).forEach((row: any,index: number) => {

        const fg = this.createSaleInvoiceDetail();

        fg.patchValue({
          saleInvoiceDetailId: row.SaleInvoiceDetailId,
          saleInvoiceId: row.SaleInvoiceId,
          itemId: row.ItemId,
          remarks: row.Remarks,
          hsn: row.HSN,
          size:row.Size,
          artNo: row.ArtNo,
          unit: row.Unit,
          qty: row.Qty,
          rate: row.Rate,
          mRate: row.MRate,
          discPer: row.DiscPer,
          discAmt: row.DiscAmt,
          // taxableValueId: row.TaxableValueId,
            taxableValueId:
    row.TaxableValueId != null
      ? Number(row.TaxableValueId)
      : null,
includedRate:row.IncludedRate,
          accountId: row.AccountId,
          taxPercent: row.TaxPercent,
          rowTotal: row.RowTotal,
          taxTableRowSubTotal: row.taxTableRowSubTotal

        }, { emitEvent: false });

        this.saleInvoiceDetails.push(fg);
          // Initialize search for this row
  this.filteredItems[index] = [...this.listOfAllItem];

  this.itemSearchCtrls[index] = new FormControl('');

  this.itemSearchCtrls[index].valueChanges.subscribe(value => {

    const search = (value || '').toLowerCase();

    this.filteredItems[index] = this.listOfAllItem.filter(item =>
      (item.itemName || '').toLowerCase().includes(search)
    ).sort((a: any, b: any) => {

      const aName = (a.itemName || '').toLowerCase();
      const bName = (b.itemName || '').toLowerCase();

      const aStarts = aName.startsWith(search);
      const bStarts = bName.startsWith(search);

      // Items starting with search come first
      if (aStarts && !bStarts) return -1;
      if (!aStarts && bStarts) return 1;

      // Then alphabetical
      return aName.localeCompare(bName);
    });
;

  });

  this.filteredTaxes[index] = [...this.listOfTaxTableData];

this.taxSearchCtrls[index] = new FormControl('');

// this.taxSearchCtrls[index].valueChanges.subscribe(value => {

//   const search = (value || '').toLowerCase();

//   this.filteredTaxes[index] =
//     this.listOfTaxTableData.filter(tax =>
//       (tax.salePurcAccountName || '')
//         .toLowerCase()
//         .includes(search)
//     );

// });
this.taxSearchCtrls[index].valueChanges.subscribe(value => {

  const search = (value || '').toLowerCase().trim();

  this.filteredTaxes[index] = this.listOfTaxTableData
    .filter((tax: any) =>
      (tax.salePurcAccountName || '').toLowerCase().includes(search)
    )
    .sort((a: any, b: any) => {

      const aName = (a.salePurcAccountName || '').toLowerCase();
      const bName = (b.salePurcAccountName || '').toLowerCase();

      const aStarts = aName.startsWith(search);
      const bStarts = bName.startsWith(search);

      // Names starting with search text first
      if (aStarts && !bStarts) return -1;
      if (!aStarts && bStarts) return 1;

      // Then alphabetical
      return aName.localeCompare(bName);
    });

});
        this.listenRowCalculation(fg);
        // this.recalculateTax(fg);
      
      });

      /* FINAL TOTAL RECALC */
      this.recalculateInvoiceTaxRates();
      this.recalculateSubTotal();
       this.isLoading = false;
       this.isSaving = false;   // optional

      console.log(
        'FINAL FORM VALUE 👉',
        this.addEditForm.value
      );
    });
}

// updateData(): void {

//   console.log('Before Patch 👉', this.addEditForm.value);

//   this.http.getAllDataIdSale(ApiUrl.getSaleDataForUpdate,this.categoryId)
//     .subscribe((d: any) => {

//       console.log('API DATA:', d);

//       this.addEditForm.patchValue({
//         invoiceNo: d.InvoiceNo
//       });

//       console.log('After Patch 👉', this.addEditForm.value);

//     });
// }



private safeDate(date: string | Date | null): string {
  let d = new Date(date as any);

  // If invalid date, use current date
  if (!date || isNaN(d.getTime())) {
    d = new Date();
  }
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
}


  getInvoiceHeading() {

    this.http.getAllDataId(ApiUrl.listOfSaleData, this.companyId)
      .subscribe((res: any[]) => {

        if (res?.length) {

          const sorted = res.sort((a, b) =>
            b.saleInvoiceId - a.saleInvoiceId
          );

          const lastHeading = sorted[0].invoiceHeadingInt;

          this.addEditForm.patchValue({
            invoiceHeadingInt: lastHeading
          });

          // ✅ trigger same logic as dropdown change
          this.loadHeadingData(lastHeading);

        }

      });
  }
  loadHeadingData(headingId: number) {

  if (!headingId) return;

  this.http.getAllDataId(ApiUrl.getSaleHeading, headingId)
    .subscribe({
      next: (res: any) => {

        if (res?.success && res.data) {
          const data = res.data;
          this.headingPermission = data.permission;
        }

        this.showSpiner = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.showSpiner = false;
        this.cdr.detectChanges();
      }
    });

  // ❗ don't regenerate invoice number in edit mode
  if(!this.isEditMode){
    this.getNextInvoiceNumber(Number(headingId));
  }
}


onOtherChargeTab(event: KeyboardEvent) {

  // Only handle Enter or Tab
  if (event.key !== 'Enter' && event.key !== 'Tab') {
    return;
  }

  const value = Number(this.addEditForm.get('value')?.value || 0);
  const otherCharge = Number(this.addEditForm.get('otherCharge')?.value || 0);

  // Value entered but Other Charge not selected
  if (value > 0 && !otherCharge) {
    event.preventDefault();

    this.addEditForm.get('otherCharge')?.markAsTouched();

    this.snackBar.open(
      'Please select Other Charge',
      'Close',
      { duration: 2000 }
    );

    return;
  }

  // Allow focus to move to next control
  // (No preventDefault here)
}

onOtherChargeSelected(): void {
  setTimeout(() => {
    const el = document.querySelector(
      'input[formControlName="value1"]'
    ) as HTMLInputElement;

    el?.focus();
  }, 0);
}
focusValue1(): void {
  setTimeout(() => {
    const el = document.querySelector(
      'input[formControlName="value1"]'
    ) as HTMLInputElement;

    el?.focus();
  });
}

onOtherCharge1Tab(event: KeyboardEvent) {

  if (event.key !== 'Tab') return;

  const value1 = Number(
    this.addEditForm.get('value1')?.value || 0
  );

  const otherCharge1 = Number(
    this.addEditForm.get('otherCharge1')?.value || 0
  );

  // stop tab movement
  if (value1 > 0 && otherCharge1 === 0) {

    event.preventDefault();

    this.addEditForm
      .get('otherCharge1')
      ?.markAsTouched();

    this.snackBar.open(
      'Please select Other Charge 1',
      'Close',
      { duration: 2000 }
    );
  }
}
onOtherCharge1Enter(): void {
  setTimeout(() => {
    this.saveButton.nativeElement.focus();
  }, 0);
}

onValue1Enter(): void {
  this.restoreZero('value1');

  const value1 = Number(this.addEditForm.get('value1')?.value || 0);

  setTimeout(() => {
    if (value1 === 0) {
      this.saveButton.nativeElement.focus();
    } else {
      this.otherChargeSelect1.focus();
      this.otherChargeSelect1.open();
    }
  });
}
onOtherCharge1Selected(): void {
  setTimeout(() => {
    this.saveButton.nativeElement.focus();
  }, 0);
}
currentTaxRowIndex: number = 0;
setCurrentTaxRow(index: number): void {
  this.currentTaxRowIndex = index;

  console.log(
    'CURRENT TAX ROW:',
    this.currentTaxRowIndex
  );
}

showRemarksTooltip(
  tooltip: MatTooltip,
  value: unknown
): void {

  const remarks =
    String(value ?? '').trim();

  setTimeout(() => {

    if (remarks) {
      tooltip.show();
    } else {
      tooltip.hide();
    }

  }, 0);
}

goBackFromValue(event: Event): void {

  event.preventDefault();
  event.stopPropagation();

  // Directly check screenConfig
  if (this.screenConfig?.billDetailsSale === true) {

    setTimeout(() => {

      const advanceInput =
        this.advanceInput?.nativeElement;

      if (!advanceInput) {
        return;
      }

      advanceInput.focus();
      advanceInput.select();

    }, 0);

    return;
  }

  // Bill Details false होने पर Tax select पर जाए
  this.focusTaxSelect();
}
focusTaxSelect(): void {

  const taxSelectList = this.taxSelects.toArray();

  const taxSelect =
    taxSelectList[this.currentTaxRowIndex];

  if (!taxSelect) {
    return;
  }

  taxSelect.focus();
}

makeForm() {
  this.addEditForm = this.fb.group({
  saleInvoiceId: [0],
  model: ['SaleInvoice'], // 👈 ADD THIS
  invoiceHeading: [''],
  invoiceHeadingInt: ['',Validators.required],
  companyId: [this.companyId],
  shipTo:[0],
  invoiceNo: [''],
  invoiceDate: [this.formatDateForInput(new Date())],
claimDate: [new Date()],

  accountId: ['',Validators.required],
  transport: [''],
   TransportNameManual: [''],
     billNo:[''],
   billDate:[''],
   billAmount:[0],
   billTaxAmount:[0],
   billFreight:[''],
   advance:[0],
  shippingBillNo: [''],
  grNo: [''],
  orderNo: [''],
  vehicle: [''],
  formNo: [''],
  weight: [''],
  creditDays: [''],
  packingNo: [''],
  docuThru: [''],
  station: [''],
  rgpNo: [''],
  dated: [''],
  freight: [''],
  packages: [''],
  pvtMark: [''],
  dueDate: [''],
  ecomGSTIN: [''],
  ewayNo: [''],
  shBNo: [''],
  shipDate: [''],
  shipPartNo: [''],
  portLoading: [''],
  portDischarge: [''],
  finalDestination: [''],
  entrBy: [''],
  subTotal: [0],
  roundAndTotal: [0],
  taxableSale: [0],
  centralGst: [0],
  localGst: [0],
  tcs: [0],
  swachBharat: [0],
  value: [0],
  otherCharge: [0],
  value1: [0],
  otherCharge1: [0],
  extraAmount: [0],

  saleInvoiceDetails: this.fb.array([])
  /** ✅ FORM ARRAY */
  
});
this.addInvoiceDetailRow();

}
get saleInvoiceDetails(): FormArray {
  return this.addEditForm.get('saleInvoiceDetails') as FormArray;
}
getSelectedItemName(index: number): string {

  const itemId = this.saleInvoiceDetails
    .at(index)
    .get('itemId')
    ?.value;

  if (!itemId) {
    return '';
  }

  const item = this.listOfAllItem.find(
    (x: any) => x.itemId === itemId
  );

  return item?.itemName || '';
}
getRowControl(i: number, control: string) {
  return this.saleInvoiceDetails.at(i).get(control);
}
isRowInvalid(i: number, control: string, error?: string): boolean {
  const c = this.saleInvoiceDetails.at(i).get(control);
  if (!c) return false;

  return (
    c.invalid &&
    (c.touched || c.dirty || this.submit) &&
    (error ? c.hasError(error) : true)
  );
}

onQtyFocus(index: number) {
  const control = this.saleInvoiceDetails.at(index).get('qty');

  const value = Number(control?.value);

  if (value === 0) {
    control?.setValue('', { emitEvent: false });
  }
}
clearZeroOnFocus(index: number, controlName: string): void {
  const control = this.saleInvoiceDetails.at(index).get(controlName);

  if (!control) return;

  const value = Number(control.value);

  if (value === 0) {
    control.setValue('', { emitEvent: false });
  }
}
onNumberFocus(index: number, controlName: string): void {
  const row = this.saleInvoiceDetails.at(index) as FormGroup;
  const control = row.get(controlName);

  if (!control) return;

  if (+control.value === 0) {
    control.setValue(null, { emitEvent: false });
  }
}

onNumberBlur(index: number, controlName: string): void {
  const row = this.saleInvoiceDetails.at(index) as FormGroup;
  const control = row.get(controlName);

  if (!control) return;

  if (control.value === null || control.value === '') {
    control.setValue(0, { emitEvent: false });
  }
}
createSaleInvoiceDetail(): FormGroup {
  return this.fb.group({
    barcode: [''],
    itemId: ['',Validators.required],
    remarks: [''],
    hsn: [''],
    unit:[''],
    artNo: [''],
    size: [''],
    color: [''],
    pack1: [''],
    pack2: [''],
    qty: [''],

    rate: [''],
    mRate: [0],
    discPer: [0],
    discAmt: [0],
    taxableValueId: ['',Validators.required],
    accountId: [0],
    taxPercent: [0],
    subTaxPercent: [0],
    rowTotal: [0],
    includedRate:[],
     grossRowTotal: [0],
    taxCalculated: [false],
    taxTableRowSubTotal: [0]
    
  });
}
addInvoiceDetailRow() {
  const row = this.createSaleInvoiceDetail();
  this.saleInvoiceDetails.push(row);
  this.listenRowCalculation(row);
   this.recalculateInvoiceTaxRates();
    const index = this.saleInvoiceDetails.length - 1;

  this.filteredItems[index] = [...this.listOfAllItem];

  this.itemSearchCtrls[index] = new FormControl('');

  this.itemSearchCtrls[index].valueChanges.subscribe(value => {

    const search = (value || '').toLowerCase();

    this.filteredItems[index] = this.listOfAllItem.filter(item =>
      (item.itemName || '').toLowerCase().includes(search)
    ).sort((a: any, b: any) => {

      const aName = (a.itemName || '').toLowerCase();
      const bName = (b.itemName || '').toLowerCase();

      const aStarts = aName.startsWith(search);
      const bStarts = bName.startsWith(search);

      // Items starting with search come first
      if (aStarts && !bStarts) return -1;
      if (!aStarts && bStarts) return 1;

      // Then alphabetical
      return aName.localeCompare(bName);
    });
;

  });

  this.filteredTaxes[index] = [...this.listOfTaxTableData];

this.taxSearchCtrls[index] = new FormControl('');


this.taxSearchCtrls[index].valueChanges.subscribe(value => {

  const search = (value || '').toLowerCase().trim();

  this.filteredTaxes[index] = this.listOfTaxTableData
    .filter((tax: any) =>
      (tax.salePurcAccountName || '').toLowerCase().includes(search)
    )
    .sort((a: any, b: any) => {

      const aName = (a.salePurcAccountName || '').toLowerCase();
      const bName = (b.salePurcAccountName || '').toLowerCase();

      const aStarts = aName.startsWith(search);
      const bStarts = bName.startsWith(search);

      // Names starting with search text first
      if (aStarts && !bStarts) return -1;
      if (!aStarts && bStarts) return 1;

      // Then alphabetical
      return aName.localeCompare(bName);
    });

});
}



// handleAddRowKeyDown(
//   event: KeyboardEvent,
//   index: number
// ): void {

//   // =====================================================
//   // SHIFT
//   // =====================================================

//   if (event.key === 'Shift') {

//     event.preventDefault();

//     // Focus your Value/Tax box
//     this.valueInput.nativeElement.focus();

//     return;
//   }

//   // =====================================================
//   // ARROW LEFT
//   // Add Button -> Tax Dropdown
//   // =====================================================

//   // =====================================================
// // ARROW LEFT
// // Add Button -> Tax Dropdown
// // =====================================================

// if (event.key === 'ArrowLeft') {

//   event.preventDefault();
//   event.stopPropagation();

//   console.log(
//     'ARROW LEFT -> TAX DROPDOWN, ROW:',
//     index
//   );

//   // ===================================================
//   // GET TAX SELECTS
//   // ===================================================

//   const taxSelectList =
//     this.taxSelects.toArray();

//   console.log(
//     'ARROW LEFT TAX SELECT COUNT:',
//     taxSelectList.length
//   );

//   // ===================================================
//   // GET TAX SELECT FOR CURRENT ROW
//   // ===================================================

//   const taxSelect =
//     taxSelectList[index];

//   if (!taxSelect) {

//     console.log(
//       'ARROW LEFT: TAX SELECT NOT FOUND FOR ROW:',
//       index
//     );

//     return;
//   }

//   console.log(
//     'ARROW LEFT TAX SELECT:',
//     taxSelect
//   );

//   // ===================================================
//   // FOCUS TAX DROPDOWN
//   // ===================================================

//   setTimeout(() => {

//     taxSelect.focus();

//     console.log(
//       'ARROW LEFT FINAL ACTIVE:',
//       document.activeElement
//     );

//   }, 50);

//   return;
// }

//   // =====================================================
//   // NORMAL ENTER -> ADD ROW
//   // =====================================================

//   if (event.key === 'Enter') {

//     event.preventDefault();

//     this.handleAddRow(index);

//     // Focus first control of the new row
//     setTimeout(() => {

//       const nextItem =
//         document.getElementById(
//           'itemSelect' + (index + 1)
//         );

//       nextItem?.focus();

//     }, 0);

//     return;
//   }
// }
handleAddRowKeyDown(
  event: KeyboardEvent,
  index: number
): void {

  // =====================================================
  // SHIFT
  // =====================================================

  if (event.key === 'Shift') {

    event.preventDefault();
    event.stopPropagation();

    const showMore =
      this.screenConfig?.billDetailsSale === true;

    if (showMore) {

      // TRUE → BILL NO
      setTimeout(() => {
        this.billNoInput?.nativeElement.focus();
      }, 0);

    } else {

      // FALSE → VALUE
      setTimeout(() => {
        this.valueInput?.nativeElement.focus();
      }, 0);

    }

    return;
  }

  // =====================================================
  // ARROW LEFT
  // =====================================================

  if (event.key === 'ArrowLeft') {

    event.preventDefault();
    event.stopPropagation();

    const taxSelectList =
      this.taxSelects.toArray();

    const taxSelect =
      taxSelectList[index];

    if (!taxSelect) {
      return;
    }

    setTimeout(() => {
      taxSelect.focus();
    }, 50);

    return;
  }

  // =====================================================
  // ENTER → ADD ROW
  // =====================================================

  if (event.key === 'Enter') {

    event.preventDefault();

    this.handleAddRow(index);

    setTimeout(() => {

      const nextItem =
        document.getElementById(
          'itemSelect' + (index + 1)
        );

      nextItem?.focus();

    }, 0);

    return;
  }
}
handleAddRowClick(index: number) {
  this.handleAddRow(index);

  // Focus first control of the new row
  setTimeout(() => {
    const nextItem = document.getElementById('itemSelect' + (index + 1));
    nextItem?.focus();
  }, 0);
}
handleAddRow(index: number) {
  // Only add on last row
  if (index !== this.saleInvoiceDetails.length - 1) return;

  // Block if row invalid
  if (this.saleInvoiceDetails.at(index).invalid) return;

  // Get current row and selected item
  const currentRow = this.saleInvoiceDetails.at(index) as FormGroup;
  const selectedItemId = currentRow.get('itemId')?.value;

  // Add new row
  this.addInvoiceDetailRow();

  // New row index
  const newIndex = this.saleInvoiceDetails.length - 1;
  const newRow = this.saleInvoiceDetails.at(newIndex) as FormGroup;

  // Select the same item
  newRow.patchValue({
    itemId: selectedItemId
  });

  // Fill barcode, HSN, rate, tax, etc.
  this.onItemChange(newIndex);

  // Wait for DOM render
  setTimeout(() => {
    this.cdr.detectChanges();

    const items = this.itemSelects.toArray();
    const last = items[items.length - 1];
    last?.nativeElement?.focus();
  });
}

onTaxKeyDown(
  event: KeyboardEvent,
  index: number,
  taxSelect: MatSelect
): void {

  // =====================================================
  // ARROW LEFT
  // =====================================================

  if (event.key === 'ArrowLeft') {

    event.preventDefault();
    event.stopPropagation();

    console.log(
      'TAX ARROW LEFT ROW:',
      index
    );

    // Close THIS exact tax dropdown
    if (taxSelect?.panelOpen) {
      taxSelect.close();
    }

    // Go to previous field in SAME row
    this.goBackFromTax(
      index
    );

    return;
  }


  // =====================================================
  // ENTER
  // YOUR EXISTING LOGIC
  // =====================================================

  if (event.key !== 'Enter') {
    return;
  }

  event.preventDefault();

  // only add on last row
  if (
    index !==
    this.saleInvoiceDetails.length - 1
  ) {
    return;
  }

  // block if row invalid
  if (
    this.saleInvoiceDetails
      .at(index)
      .invalid
  ) {
    return;
  }

  // add new row
  this.addInvoiceDetailRow();

  // wait for DOM render
  setTimeout(() => {

    this.cdr.detectChanges();

    const items =
      this.itemSelects.toArray();

    const last =
      items[items.length - 1];

    last?.nativeElement?.focus();

  }, 100);
}

// removeInvoiceDetailRow(index: number) {

//   // prevent removing first row
//   if (index === 0) {
//     return;
//   }

//   // remove row
//   this.saleInvoiceDetails.removeAt(index);

//   // 🔁 Recalculate everything properly
//   this.saleInvoiceDetails.controls.forEach((row: any) => {
//     this.recalculateTax(row);
//   });

//   this.recalculateInvoiceTaxRates();
//   this.recalculateSubTotal();
// }
onRemarksKeyDown(event: KeyboardEvent, index: number): void {

  // Sirf Shift key par
  if (!event.shiftKey || event.key !== 'Shift') {
    return;
  }

  const remarksControl = this.saleInvoiceDetails
    .at(index)
    .get('remarks');

  const remarks = remarksControl?.value?.toString().trim() || '';

  // Remarks mein text hai → remove nahi karna
  if (remarks.length > 0) {
    return;
  }

  event.preventDefault();
  this.removeRowAndFocus(index);
}

removeRowAndFocus1(index: number) {
   
    // Remove row
    this.saleInvoiceDetails.removeAt(index);

    // Recalculate everything
    this.saleInvoiceDetails.controls.forEach((row: any) => {
      this.recalculateTax(row);
    });

    this.recalculateInvoiceTaxRates();
    this.recalculateSubTotal();

  setTimeout(() => {
    this.valueInput?.nativeElement.focus();
  });
}
removeInvoiceDetailRow(index: number): void {

  // Prevent removing first row
  if (index === 0) {
    return;
  }

  const dialogRef = this.dialog.open(ConfirmItemDelete, {
    width: '400px',
    disableClose: true,
    data: {
      title: 'Delete Row',
      message: 'Are you sure you want to delete this row?'
    }
  });

  dialogRef.afterClosed().subscribe(result => {

    if (!result) {
      return;
    }

    // =====================================================
    // REMOVE ONLY THE SELECTED ROW
    // =====================================================
    this.saleInvoiceDetails.removeAt(index);

    // =====================================================
    // IMPORTANT:
    // DO NOT CALL recalculateTax() FOR REMAINING ROWS
    // Their qty, rate, rowTotal and tax values must remain
    // exactly as they were before deleting the row.
    // =====================================================

    // Recalculate only invoice-level values
    this.recalculateInvoiceTaxRates();
    this.recalculateSubTotal();

    // =====================================================
    // REFRESH UI
    // =====================================================
    this.cdr.detectChanges();

    // =====================================================
    // FOCUS
    // =====================================================
    setTimeout(() => {
      this.valueInput?.nativeElement.focus();
    }, 0);
  });
}
// removeRowAndFocus(index: number) {

//   const row = this.saleInvoiceDetails.at(index) as FormGroup;

//   const qty = +row.get('qty')?.value || 0;
//   const rate = +row.get('rate')?.value || 0;
//   const rowTotal = +row.get('rowTotal')?.value || 0;

//   if (qty > 0 || rate > 0 || rowTotal > 0) {

//     const dialogRef = this.dialog.open(ConfirmItemDelete, {
//       width: '400px',
//       disableClose: true,
//       data: {
//         title: 'Delete Row',
//         message: 'This row contains data. Are you sure you want to delete it?'
//       }
//     });

//     dialogRef.afterClosed().subscribe(result => {

//       if (!result) {
//         return;
//       }

//       this.removeInvoiceDetailRow(index);

//       setTimeout(() => {
//         this.valueInput?.nativeElement.focus();
//       });

//     });

//     return;
//   }

//   this.removeInvoiceDetailRow(index);

//   setTimeout(() => {
//     this.valueInput?.nativeElement.focus();
//   });
// }
removeRowAndFocus(index: number) {

  const row = this.saleInvoiceDetails.at(index) as FormGroup;

  if (!row) {
    return;
  }

  const qty = Number(row.get('qty')?.value ?? 0);
  const rowTotal = Number(row.get('rowTotal')?.value ?? 0);

  console.log('Qty:', qty);
  console.log('Row Total:', rowTotal);

  // Empty row -> delete directly
  if (qty === 0 && rowTotal === 0) {
   console.log('Deleting directly - dialog should NOT open');
    this.removeRowAndFocus1(index);

  setTimeout(() => {

      if (this.screenConfig?.billDetailsSale === true) {

        // TRUE → BILL NO
        this.billNoInput?.nativeElement.focus();

      } else {

        // FALSE → VALUE
        this.valueInput?.nativeElement.focus();

      }

    });

    return;
  }
 

   this.snackBar.open('You cannot delete this row.', 'Close', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top'
    });


}
listenRowCalculation(row: FormGroup): void {

  const qtyCtrl = row.get('qty');
  const rateCtrl = row.get('rate');
  const discPerCtrl = row.get('discPer');
  const discAmtCtrl = row.get('discAmt');
  const rowTotalCtrl = row.get('rowTotal');
  const taxCtrl = row.get('taxableValueId');

  let updating = false;

  // =====================================================
  // BASE
  // =====================================================

  const calculateBase = (): number => {

    const qty =
      Number(qtyCtrl?.value) || 0;

    const rate =
      Number(rateCtrl?.value) || 0;

    return qty * rate;
  };


  // =====================================================
  // DISCOUNT %
  // =====================================================

  const calculateFromPercent = (): void => {

    if (updating) {
      return;
    }

    const amount =
      calculateBase();

    const discPer =
      Number(discPerCtrl?.value) || 0;

    const discAmt =
      (amount * discPer) / 100;

    const grossAmount =
      Math.max(0, amount - discAmt);

    row.patchValue({

      discAmt:
        Number(discAmt.toFixed(2)),

      discPer:
        Number(discPer.toFixed(2)),

      rowTotal:
        this.formatRowTotal(row, grossAmount),

      grossRowTotal:
        Number(grossAmount.toFixed(2)),

      taxTableRowSubTotal:
        Number(grossAmount.toFixed(2)),

      taxCalculated:
        false

    }, {
      emitEvent: false
    });

    const taxId =
      Number(taxCtrl?.value) || 0;

    if (taxId > 0) {

      this.recalculateTax(
        row,
        true
      );

    } else {

      this.recalculateInvoiceTaxRates();
      this.recalculateSubTotal();

    }
  };


  // =====================================================
  // DISCOUNT AMOUNT
  // =====================================================

  const calculateFromAmount = (): void => {

    if (updating) {
      return;
    }

    const amount =
      calculateBase();

    const discAmt =
      Number(discAmtCtrl?.value) || 0;

    const discPer =
      amount > 0
        ? (discAmt / amount) * 100
        : 0;

    const grossAmount =
      Math.max(0, amount - discAmt);

    row.patchValue({

      discPer:
        Number(discPer.toFixed(2)),

      rowTotal:
        Number(grossAmount.toFixed(2)),

      grossRowTotal:
        Number(grossAmount.toFixed(2)),

      taxTableRowSubTotal:
        Number(grossAmount.toFixed(2)),

      taxCalculated:
        false

    }, {
      emitEvent: false
    });

    const taxId =
      Number(taxCtrl?.value) || 0;

    if (taxId > 0) {

      this.recalculateTax(
        row,
        true
      );

    } else {

      this.recalculateInvoiceTaxRates();
      this.recalculateSubTotal();

    }
  };


  // =====================================================
  // QTY CHANGE
  //
  // IMPORTANT:
  // If Qty is cleared, clear calculated amounts immediately.
  //
  // Rate is NOT recalculated while typing.
  // =====================================================

  qtyCtrl?.valueChanges.subscribe((value: any) => {

    if (updating) {
      return;
    }

    const qty =
      Number(value) || 0;

    const rate =
      Number(rateCtrl?.value) || 0;


    // ===================================================
    // QTY CLEARED
    // ===================================================

    if (qty <= 0) {

      updating = true;

      row.patchValue({

        rowTotal: 0,

        grossRowTotal: 0,

        taxTableRowSubTotal: 0,

        discAmt: 0,

        taxCalculated: false

      }, {
        emitEvent: false
      });

      updating = false;

      this.recalculateInvoiceTaxRates();
      this.recalculateSubTotal();

      return;
    }


    // ===================================================
    // RATE NOT AVAILABLE
    //
    // Don't keep old Amount.
    // ===================================================

    if (rate <= 0) {

      updating = true;

      row.patchValue({

        rowTotal: 0,

        grossRowTotal: 0,

        taxTableRowSubTotal: 0,

        discAmt: 0,

        taxCalculated: false

      }, {
        emitEvent: false
      });

      updating = false;

      this.recalculateInvoiceTaxRates();
      this.recalculateSubTotal();

      return;
    }


    // ===================================================
    // NORMAL QTY CHANGE
    // ===================================================

    const discPer =
      Number(discPerCtrl?.value) || 0;

    const gross =
      qty * rate;

    const discAmt =
      (gross * discPer) / 100;

    const newGross =
      Math.max(
        0,
        gross - discAmt
      );


    updating = true;

    row.patchValue({

      discAmt:
        Number(discAmt.toFixed(2)),

      // Keep current displayed Rate
      rate:
        rate,

      rowTotal:
        Number(newGross.toFixed(2)),

      grossRowTotal:
        Number(newGross.toFixed(2)),

      taxTableRowSubTotal:
        Number(newGross.toFixed(2)),

      taxCalculated:
        false

    }, {
      emitEvent: false
    });

    updating = false;


    const taxId =
      Number(taxCtrl?.value) || 0;

    if (taxId > 0) {

      // Qty changed.
      //
      // Current displayed Rate is already
      // tax-exclusive after tax calculation.
      //
      this.recalculateTax(
        row,
        false
      );

    } else {

      this.recalculateInvoiceTaxRates();
      this.recalculateSubTotal();

    }

  });


  // =====================================================
  // RATE CHANGE
  //
  // IMPORTANT:
  //
  // NO rateCtrl.valueChanges subscription here.
  //
  // Rate is handled ONLY by:
  //
  // (blur)="onRateBlur(i)"
  //
  // This allows the user to type:
  //
  // 6
  // 60
  // 600
  //
  // without Angular changing the value while typing.
  // =====================================================


  // =====================================================
  // DISCOUNT %
  // =====================================================

  discPerCtrl?.valueChanges.subscribe(() => {

    if (updating) {
      return;
    }

    calculateFromPercent();

  });


  // =====================================================
  // DISCOUNT AMOUNT
  // =====================================================

  discAmtCtrl?.valueChanges.subscribe(() => {

    if (updating) {
      return;
    }

    calculateFromAmount();

  });


  // =====================================================
  // TAX CHANGE
  //
  // DO NOT USE:
  //
  // taxCtrl.valueChanges
  //
  // Tax selection is handled by:
  //
  // (selectionChange)="onTaxChange(i)"
  //
  // =====================================================


  // =====================================================
  // MANUAL ROW TOTAL
  // =====================================================

  rowTotalCtrl?.valueChanges.subscribe((value) => {

    if (
      value === null ||
      value === '' ||
      value.toString().endsWith('.')
    ) {
      return;
    }

    if (updating) {
      return;
    }

    updating = true;

    const rowTotal =
      Number(value) || 0;

    let qty =
      Number(qtyCtrl?.value) || 0;

    let rate =
      Number(rateCtrl?.value) || 0;

    const discAmt =
      Number(discAmtCtrl?.value) || 0;


    // =================================================
    // BOTH ZERO
    // =================================================

    if (
      qty === 0 &&
      rate === 0 &&
      rowTotal > 0
    ) {

      qty = 1;

      rate =
        rowTotal + discAmt;

      row.patchValue({

        qty,

        rate

      }, {
        emitEvent: false
      });
    }


    // =================================================
    // QTY EXISTS
    // =================================================

    else if (
      qty > 0 &&
      rowTotal > 0
    ) {

      const baseAmount =
        rowTotal + discAmt;

      rate =
        baseAmount / qty;

      row.patchValue({

        rate:
          Number(rate.toFixed(2))

      }, {
        emitEvent: false
      });
    }


    // =================================================
    // RATE EXISTS
    // =================================================

    else if (
      qty === 0 &&
      rate > 0 &&
      rowTotal > 0
    ) {

      qty =
        rowTotal / rate;

      row.patchValue({

        qty:
          Number(qty.toFixed(2))

      }, {
        emitEvent: false
      });
    }


    // =================================================
    // UPDATE TOTAL
    // =================================================

    row.patchValue({

      grossRowTotal:
        Number(rowTotal.toFixed(2)),

      taxTableRowSubTotal:
        Number(rowTotal.toFixed(2)),

      taxCalculated:
        false

    }, {
      emitEvent: false
    });


    // =================================================
    // TAX
    // =================================================

    const taxId =
      Number(taxCtrl?.value) || 0;

    if (taxId > 0) {

      this.recalculateTax(
        row,
        true
      );

    } else {

      this.recalculateInvoiceTaxRates();
      this.recalculateSubTotal();

    }

    updating = false;

  });

}

onRateBlur(index: number): void {

  const row =
    this.saleInvoiceDetails.at(index) as FormGroup;

  if (!row) {
    return;
  }

  const qty =
    Number(row.get('qty')?.value) || 0;

  const enteredRate =
    Number(row.get('rate')?.value) || 0;

  if (qty <= 0 || enteredRate <= 0) {
    return;
  }

  const discPer =
    Number(row.get('discPer')?.value) || 0;

  const grossAmount =
    qty * enteredRate;

  const discountAmount =
    (grossAmount * discPer) / 100;

  const newGrossAmount =
    Math.max(
      0,
      grossAmount - discountAmount
    );

  row.patchValue({

    discAmt:
      Number(discountAmount.toFixed(2)),

    rowTotal:
      Number(newGrossAmount.toFixed(2)),

    grossRowTotal:
      Number(newGrossAmount.toFixed(2)),

    taxTableRowSubTotal:
      Number(newGrossAmount.toFixed(2)),

    taxCalculated: false

  }, {
    emitEvent: false
  });

  const taxId =
    Number(row.get('taxableValueId')?.value) || 0;

  if (taxId > 0) {

    this.recalculateTax(row, true);

  } else {

    this.recalculateInvoiceTaxRates();
    this.recalculateSubTotal();

  }
}




onRateEnter(index: number): void {

  // Calculate the entered rate
  this.onRateBlur(index);

  // Move to next input
  setTimeout(() => {

    const activeElement =
      document.activeElement as HTMLElement;

    const inputs = Array.from(
      document.querySelectorAll(
        'input, textarea, mat-select, button'
      )
    ) as HTMLElement[];

    const currentIndex =
      inputs.indexOf(activeElement);

    if (
      currentIndex >= 0 &&
      currentIndex < inputs.length - 1
    ) {
      inputs[currentIndex + 1]?.focus();
    }

  }, 50);
}


onRateFocusOut(index: number): void {

  const row =
    this.saleInvoiceDetails.at(index) as FormGroup;

  if (!row) {
    return;
  }

  const qty =
    Number(row.get('qty')?.value) || 0;




  const enteredRate =
    Number(row.get('rate')?.value) || 0;
    
    row.get('rate')?.setValue(
  enteredRate.toFixed(2),
  
  { emitEvent: false }
);


    row.patchValue({
  includedRate: enteredRate.toFixed(2)
},);

  // Nothing entered
  if (qty <= 0 || enteredRate <= 0) {
    return;
  }

  const discPer =
    Number(row.get('discPer')?.value) || 0;

  // =====================================================
  // USER ENTERED RATE
  // =====================================================

  const grossAmount =
    qty * enteredRate;

  const discountAmount =
    (grossAmount * discPer) / 100;

  const newGrossAmount =
    Math.max(
      0,
      grossAmount - discountAmount
    );

  // =====================================================
  // UPDATE GROSS
  // =====================================================

  row.patchValue({

    discAmt:
      Number(discountAmount.toFixed(2)),

    rowTotal:
      newGrossAmount.toFixed(2),

    grossRowTotal:
      Number(newGrossAmount.toFixed(2)),

    taxTableRowSubTotal:
      Number(newGrossAmount.toFixed(2)),

    taxCalculated:
      false

  }, {
    emitEvent: false
  });

  // =====================================================
  // TAX
  // =====================================================

  const taxId =
    Number(row.get('taxableValueId')?.value) || 0;

  if (taxId > 0) {

    this.recalculateTax(
      row,
      true
    );

  } else {

    this.recalculateInvoiceTaxRates();
    this.recalculateSubTotal();

  }
}
recalculateTax(
  row: FormGroup,
  rateChanged: boolean = true
): void {

  const qty =
    Number(row.get('qty')?.value) || 0;

  const taxId =
    Number(row.get('taxableValueId')?.value) || 0;

  const grossRowTotal =
    Number(row.get('rowTotal')?.value) || 0;

  if (qty <= 0 || grossRowTotal <= 0) {
    return;
  }

  const tax =
    this.listOfTaxTableData.find(
      x => Number(x.id) === taxId
    );

  if (!taxId || !tax) {

    row.patchValue({

      grossRowTotal:
        Number(grossRowTotal.toFixed(2)),

      taxTableRowSubTotal:
        Number(grossRowTotal.toFixed(2)),

      taxCalculated:
        false

    }, {
      emitEvent: false
    });

    this.recalculateInvoiceTaxRates();
    this.recalculateSubTotal();

    return;
  }


  // =====================================================
  // TAX %
  // =====================================================

  const taxPercent =
    Number(tax.totalax) || 0;


  // =====================================================
  // TAX-INCLUSIVE → TAX-EXCLUSIVE
  // =====================================================

  const taxableAmount =
    taxPercent > 0
      ? grossRowTotal /
        (1 + taxPercent / 100)
      : grossRowTotal;


  const roundedTaxableAmount =
    Number(
      taxableAmount.toFixed(2)
    );


  // =====================================================
  // TAX
  // =====================================================

  const taxAmount =
    Number(
      (
        grossRowTotal -
        roundedTaxableAmount
      ).toFixed(2)
    );


  // =====================================================
  // RATE
  // =====================================================

  let finalRate =
    Number(row.get('rate')?.value) || 0;


  // =====================================================
  // ONLY RATE CHANGE / TAX SELECTION
  // CHANGES DISPLAY RATE
  // =====================================================

  if (rateChanged) {

    finalRate =
      Number(
        (
          roundedTaxableAmount /
          qty
        ).toFixed(2)
      );
  }


  // =====================================================
  // UPDATE
  // =====================================================

  row.patchValue({

    // Tax-exclusive amount
    rowTotal:
      roundedTaxableAmount,

    // GST base
    taxTableRowSubTotal:
      roundedTaxableAmount,

    // Qty change keeps old Rate
    // Rate change gets new Rate
    rate:
      finalRate,

    // Original gross
    grossRowTotal:
      Number(
        grossRowTotal.toFixed(2)
      ),

    taxPercent:
      taxPercent,

    taxCalculated:
      true

  }, {
    emitEvent: false
  });


  console.log(
    '🔥 TALLY TAX CALCULATION',
    {
      qty,
      taxId,
      taxPercent,

      gross:
        grossRowTotal,

      taxable:
        roundedTaxableAmount,

      tax:
        taxAmount,

      rateChanged,

      finalRate
    }
  );


  this.recalculateInvoiceTaxRates();
  this.recalculateSubTotal();
}



// recalculateSubTotal() {

//   let rowsTotal = 0;

//   this.saleInvoiceDetails.controls.forEach((row: any) => {

//     const rowTotal =
//       Number(row.get('rowTotal')?.value) || 0;

//     const taxId =
//       Number(row.get('taxableValueId')?.value) || 0;

//     let taxAmount = 0;

//     if (taxId) {

//       const tax = this.listOfTaxTableData.find(
//         x => x.id === taxId
//       );

//       if (tax) {

//         const taxPercent =
//           Number(tax.totalax) || 0;

//         // Tax calculated on original Qty × Rate
//         const qty =
//           Number(row.get('qty')?.value) || 0;

//         const rate =
//           Number(row.get('rate')?.value) || 0;

//         const baseAmount = qty * rate;

//         taxAmount = (baseAmount * taxPercent) / 100;
//       }
//     }

//     // rowTotal + tax
//     const rowSubTotal = rowTotal + taxAmount;

//     rowsTotal += rowSubTotal;
//   });

//   const value =
//     Number(this.addEditForm.get('value')?.value) || 0;

//   const value1 =
//     Number(this.addEditForm.get('value1')?.value) || 0;

//   let subTotal = rowsTotal + value + value1;

//   subTotal =
//     Math.round((subTotal + Number.EPSILON) * 100) / 100;

//   const roundAndTotal =
//     this.calculateRoundOff(subTotal);

//   this.addEditForm.patchValue({
//     subTotal: subTotal,
//     roundAndTotal: roundAndTotal
//   }, {
//     emitEvent: false
//   });
// }

recalculateSubTotal(): void {
  let rowsTotal = 0;

  this.saleInvoiceDetails.controls.forEach((row: any) => {
    const rowTotal = Number(row.get('rowTotal')?.value) || 0;
    const taxId = Number(row.get('taxableValueId')?.value) || 0;

    let taxAmount = 0;

    if (taxId) {
      const tax = this.listOfTaxTableData.find(
        x => Number(x.id) === taxId
      );

      if (tax) {
        const qty = Number(row.get('qty')?.value) || 0;
        const rate = Number(row.get('rate')?.value) || 0;
        const taxPercent = Number(tax.totalax) || 0;

        taxAmount = (qty * rate * taxPercent) / 100;
      }
    }

    rowsTotal += rowTotal + taxAmount;
  });

  const value = Number(this.addEditForm.get('value')?.value) || 0;
  const value1 = Number(this.addEditForm.get('value1')?.value) || 0;
  const billTaxAmount =
    Number(this.addEditForm.get('billTaxAmount')?.value) || 0;
  const billFreight =
    Number(this.addEditForm.get('billFreight')?.value) || 0;
  const advance =
    Number(this.addEditForm.get('advance')?.value) || 0;

  const subTotal = Math.round(
    (rowsTotal + value + value1 + billTaxAmount + billFreight
      - advance + Number.EPSILON) * 100
  ) / 100;

  // this.addEditForm.patchValue({
  //   subTotal,
  //   roundAndTotal: this.calculateRoundOff(subTotal)
  // }, { emitEvent: false });
  this.addEditForm.patchValue({
  subTotal: subTotal.toFixed(2),
  roundAndTotal: this.calculateRoundOff(subTotal).toFixed(2)
}, { emitEvent: false });
}
onRowTotalBlur(index: number) {

  const row = this.saleInvoiceDetails.at(index) as FormGroup;

  const rowTotalControl = row.get('rowTotal');
  const unitId = row.get('unit')?.value;

  if (!rowTotalControl) {
    return;
  }

  // Find selected unit
  const selectedUnit = this.listOfUnit.find(
    (x: any) => Number(x.id) === Number(unitId)
  );

  // Decimal places from unit
  const decimalPlaces =
    Number(selectedUnit?.decimal ?? 0);

  // Current displayed/calculated row total
  const rowTotal =
    parseFloat(rowTotalControl.value || 0);

  // Format row total only
  rowTotalControl.setValue(
    rowTotal.toFixed(decimalPlaces),
    {
      emitEvent: false
    }
  );

  // Recalculate tax
  this.recalculateTax(row);
}



onRateKeyDown(event: KeyboardEvent, index: number): void {

  if (
    event.key !== 'Tab' &&
    event.key !== 'Enter'
  ) {
    return;
  }

  const row =
    this.saleInvoiceDetails.at(index) as FormGroup;

  if (!row) {
    return;
  }

  const rate =
    Number(row.get('rate')?.value) || 0;

  const qty =
    Number(row.get('qty')?.value) || 0;

  if (rate <= 0 || qty <= 0) {

    event.preventDefault();
    event.stopPropagation();

    row.get('rate')?.markAsTouched();

    (event.target as HTMLInputElement).focus();

    return;
  }

  // Calculate the rate first
  this.onRateBlur(index);

  // Stop default Enter/Tab
  event.preventDefault();
  event.stopPropagation();

  const form =
    (event.target as HTMLElement).closest('form');

  if (!form) {
    return;
  }

  const elements = Array.from(
    form.querySelectorAll(
      'input:not([disabled]):not([readonly]), ' +
      'textarea:not([disabled]):not([readonly]), ' +
      'button:not([disabled]), ' +
      '.mat-mdc-select'
    )
  ) as HTMLElement[];

  const current =
    event.target as HTMLElement;

  const currentIndex =
    elements.indexOf(current);

  if (
    currentIndex > -1 &&
    currentIndex < elements.length - 1
  ) {

    setTimeout(() => {

      elements[currentIndex + 1]?.focus();

    }, 0);
  }
}

clearRateZeroOnFocus(index: number, controlName: string): void {
  const control = this.saleInvoiceDetails.at(index).get(controlName);

  if (Number(control?.value) === 0) {
    control?.setValue('');
  }
}

restoreZeroOnBlur(index: number, controlName: string): void {
  const control = this.saleInvoiceDetails.at(index).get(controlName);

  if (
    control &&
    (control.value === '' || control.value === null || control.value === undefined)
  ) {
    control.setValue(0);
  }
}
onRowTotalFocus(index: number): void {
  const control = this.saleInvoiceDetails.at(index).get('rowTotal');

  if (Number(control?.value) === 0) {
    control?.setValue('');
  }
}


get totalQty(): string {

  let maxDecimal = 0;

  const total = this.saleInvoiceDetails.controls.reduce(
    (sum: number, row: any) => {

      const qtyValue = row.get('qty')?.value ?? 0;
      const qty = Number(qtyValue) || 0;

      // check decimal length
      const decimalLength =
        qtyValue?.toString()?.split('.')?.[1]?.length || 0;

      maxDecimal = Math.max(maxDecimal, decimalLength);

      return sum + qty;
    },
    0
  );

  return total.toFixed(maxDecimal || 2);
}

// get totalAmount(): number {
//   return this.saleInvoiceDetails.controls.reduce((sum: number, row: any) => {
//     return sum + (Number(row.get('rowTotal')?.value) || 0);
//   }, 0);
// }


get totalAmount(): string {

  let maxDecimal = 0;

  const total = this.saleInvoiceDetails.controls.reduce(
    (sum: number, row: any) => {

      const amountValue = row.get('rowTotal')?.value ?? 0;
      const amount = Number(amountValue) || 0;

      // detect decimal length
      const decimalLength =
        amountValue?.toString()?.split('.')?.[1]?.length || 0;

      maxDecimal = Math.max(maxDecimal, decimalLength);

      return sum + amount;
    },
    0
  );

  return total.toFixed(maxDecimal || 2);
}



onTaxChange(index: number) {

  const row = this.saleInvoiceDetails.at(index) as FormGroup;

  if (!row) {
    return;
  }

  this.recalculateTax(row);

  this.recalculateInvoiceTaxRates();
}
calculateTaxForRow(row: FormGroup, tax: any) {

  const rowTotal = +row.get('rowTotal')?.value || 0;

  const totalTaxRate = +tax.totalax || 0;
  const subTotalTax = +tax.subTotalTax || 0;

  // Tax amount
  const taxAmount = (rowTotal * totalTaxRate) / 100;

  // Final amount
  const finalAmount = rowTotal + taxAmount + subTotalTax;

  row.patchValue({
    taxTableRowSubTotal: +finalAmount.toFixed(2)
  }, { emitEvent: false });
}
// recalculateInvoiceTaxRates() {

//   let centralGst = 0;
//   let localGst = 0;
//   let tcs = 0;
//   let swachBharat = 0;

//   this.saleInvoiceDetails.controls.forEach((row: any) => {

//     const taxId = row.get('taxableValueId')?.value;
//     if (!taxId) return;

//     const tax = this.listOfTaxTableData.find(
//       x => x.id === Number(taxId)
//     );

//     if (!tax) return;

//     centralGst += tax.gstApplicabeCentralRate || 0;
//     localGst += tax.gstApplicabeLocalRate || 0;
//     tcs += tax.tcsApplicabeRate || 0;
//     swachBharat += tax.swachBhartApplicableRate || 0;
//   });

//   this.addEditForm.patchValue({
//     centralGst,
//     localGst,
//     tcs,
//     swachBharat
//   }, { emitEvent: false });
// }

// recalculateInvoiceTaxRates() {

//   let centralGstAmt = 0;
//   let localGstAmt = 0;
//   let tcsAmt = 0;
//   let swachBharatAmt = 0;

//   let centralGstRate = 0;
//   let localGstRate = 0;
//   let tcsRate = 0;
//   let swachBharatRate = 0;

//   this.saleInvoiceDetails.controls.forEach((row: any) => {

//     const taxId = row.get('taxableValueId')?.value;
//     const rowTotal = Number(row.get('rowTotal')?.value) || 0;

//     if (!taxId) return;

//     const tax = this.listOfTaxTableData.find(
//       x => x.id === Number(taxId)
//     );

//     if (!tax) return;

//     const cRate = Number(tax.gstApplicabeCentralRate) || 0;
//     const lRate = Number(tax.gstApplicabeLocalRate) || 0;
//     const tcsR = Number(tax.tcsApplicabeRate) || 0;
//     const sbRate = Number(tax.swachBhartApplicableRate) || 0;

//     // ✅ accumulate percentage
//     centralGstRate += cRate;
//     localGstRate += lRate;
//     tcsRate += tcsR;
//     swachBharatRate += sbRate;

//     // ✅ accumulate amount
//     if (rowTotal > 0) {
//       centralGstAmt += (rowTotal * cRate) / 100;
//       localGstAmt += (rowTotal * lRate) / 100;
//       tcsAmt += (rowTotal * tcsR) / 100;
//       swachBharatAmt += (rowTotal * sbRate) / 100;
//     }
//   });

//   // round amounts
//   centralGstAmt = +centralGstAmt.toFixed(2);
//   localGstAmt = +localGstAmt.toFixed(2);
//   tcsAmt = +tcsAmt.toFixed(2);
//   swachBharatAmt = +swachBharatAmt.toFixed(2);

//   this.addEditForm.patchValue({
//     centralGst: centralGstAmt,
//     localGst: localGstAmt,
//     tcs: tcsAmt,
//     swachBharat: swachBharatAmt,

//     centralGstRate,
//     localGstRate,
//     tcsRate,
//     swachBharatRate
//   }, { emitEvent: false });
  
// }

recalculateInvoiceTaxRates() {

  let centralGstAmt = 0;
  let localGstAmt = 0;
  let tcsAmt = 0;
  let swachBharatAmt = 0;

  this.saleInvoiceDetails.controls.forEach((row: any) => {

    const taxId =
      Number(row.get('taxableValueId')?.value) || 0;

    if (!taxId) return;

    const tax = this.listOfTaxTableData.find(
      x => Number(x.id) === taxId
    );

    if (!tax) return;

    const cRate =
      Number(tax.gstApplicabeCentralRate) || 0;

    const lRate =
      Number(tax.gstApplicabeLocalRate) || 0;

    const tcsR =
      Number(tax.tcsApplicabeRate) || 0;

    const sbRate =
      Number(tax.swachBhartApplicableRate) || 0;


    // IMPORTANT:
    // Use actual taxable/base amount
    const baseAmount =
      Number(row.get('taxTableRowSubTotal')?.value) || 0;


    if (baseAmount > 0) {

      centralGstAmt +=
        (baseAmount * cRate) / 100;

      localGstAmt +=
        (baseAmount * lRate) / 100;

      tcsAmt +=
        (baseAmount * tcsR) / 100;

      swachBharatAmt +=
        (baseAmount * sbRate) / 100;
    }

  });


  this.addEditForm.patchValue({

    centralGst:
      Number(centralGstAmt.toFixed(2)),

    localGst:
      Number(localGstAmt.toFixed(2)),

    tcs:
      Number(tcsAmt.toFixed(2)),

    swachBharat:
      Number(swachBharatAmt.toFixed(2))

  }, {
    emitEvent: false
  });
}
getTaxRate(taxId: number, type: 'central' | 'local' | 'tcs' | 'swach'): number {

  const tax = this.listOfTaxTableData.find(x => x.id === Number(taxId));
  if (!tax) return 0;

  switch (type) {
    case 'central':
      return Number(tax.gstApplicabeCentralRate) || 0;
    case 'local':
      return Number(tax.gstApplicabeLocalRate) || 0;
    case 'tcs':
      return Number(tax.tcsApplicabeRate) || 0;
    case 'swach':
      return Number(tax.swachBhartApplicableRate) || 0;
    default:
      return 0;
  }
}



private formatDateForInput(date: Date | string): string {
  let d = new Date(date);

  if (isNaN(d.getTime())) {
    d = new Date();
  }

  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();

  return `${day}-${month}-${year}`;  // ✅ dd-MM-yyyy
}

private formatDateForSave(dateStr: string): string {
  if (!dateStr) return '';

  const [day, month, year] = dateStr.split('-');

  return `${year}-${month}-${day}`;  // ✅ yyyy-MM-dd (for .NET)
}


formatRowTotal(row: FormGroup, value: number): number {
  const unitId = row.get('unit')?.value;

  const selectedUnit = this.listOfUnit.find(
    (x: any) => Number(x.id) === Number(unitId)
  );

  const decimalPlaces = Number(selectedUnit?.decimal ?? 0);

  return Number(value.toFixed(decimalPlaces));
}


onEnterNext(event: Event): void {
  

  const target = event.target as HTMLElement;

  const elements = Array.from(
    document.querySelectorAll(
      'input, select, textarea, button, [tabindex]:not([tabindex="-1"])'
    )
  ) as HTMLElement[];

  const index = elements.indexOf(target);

  if (index > -1 && index < elements.length - 1) {
    elements[index + 1].focus();
  }
}

clearZero(controlName: string): void {
  const control = this.addEditForm.get(controlName);

  if (control?.value === '0.00' || control?.value === 0) {
    control.setValue('', { emitEvent: false });
  }
}


  // restoreZero(controlName: string): void {
  //   const control = this.addEditForm.get(controlName);

  //   if (!control) return;

  //   if (control.value === '' || control.value == null) {
  //     control.setValue(0);
  //   }
  // }
  restoreZero(controlName: string): void {
  const control = this.addEditForm.get(controlName);

  if (!control) return;

  const value = control.value;

  if (value === '' || value === null || value === undefined) {
    control.setValue('0.00', { emitEvent: false });
    return;
  }

  const num = Number(value);

  if (!isNaN(num)) {
    control.setValue(num.toFixed(2), { emitEvent: false });
  }
}

// onSubmit(): void {
//   this.submit = true;

//   if (this.addEditForm.invalid) return;

//   const isEdit = !!this.addEditForm.value.saleInvoiceId;

//   const formValue = this.addEditForm.value;

//  const payload = {
//     ...formValue,

//     // ✅ FORMAT DATES
//     invoiceDate: this.formatDateForSave(formValue.invoiceDate),
//     // claimDate: this.formatDateForSave(formValue.claimDate),

//     // ✅ FIX QTY HERE
//     saleInvoiceDetails: formValue.saleInvoiceDetails.map((row: any) => ({
//       ...row,
//       qty: row.qty ? Number(row.qty) : 0
//     }))
//   };

//   this.http.addEditData(ApiUrl.addEditSale, payload).subscribe({
//     next: () => {
//       const headingId = this.addEditForm.value.invoiceHeadingInt;
//       const invoiceNo = payload.invoiceNo;

//       // ✅ Save last invoice number (ADD mode only)
//       if (!isEdit) {
//         localStorage.setItem(`INV_${this.companyId}_${headingId}`, invoiceNo);
//       }

//       // ✅ Dynamic message
//       const message = isEdit
//         ? 'Invoice updated successfully'
//         : 'Invoice saved successfully';

//       this.snackBar.open(message, 'Close', { duration: 3000 });
//       this.dialogRef.close(true);
//     },

//     error: (err) => {
//       console.error('Save error:', err);
//       this.snackBar.open(
//         'Something went wrong while saving invoice',
//         'Close',
//         { duration: 4000 }
//       );
//     }
//   });
// }



// calculateRoundOff(value: number): number {
//   if (!value) return 0;

//   const remainder = value % 100;

//   if (remainder < 50) {
//     return value - remainder; // round down
//   } else {
//     return value + (100 - remainder); // round up
//   }
// }


submitFromButton(event: Event): void {
  event.preventDefault();
  event.stopPropagation();

  if (this.isSaving) {
    return;
  }

  this.onSubmit();
}
onSubmit(): void {
  this.submit = true;
  
for (let i = 0; i < this.saleInvoiceDetails.length; i++) {
  
  const row = this.saleInvoiceDetails.at(i) as FormGroup;

  const qty = Number(row.get('qty')?.value || 0);
  const rowTotal = Number(row.get('rowTotal')?.value || 0);
  

  if (qty === 0 && rowTotal === 0) {
     this.snackBar.open(
        'Qty and Row Total cannot be 0.',
        'Close',
        { duration: 4000 } 
      );
     

    row.get('qty')?.markAsTouched();
    row.get('rowTotal')?.markAsTouched();

    return;
  }
}
  if (this.addEditForm.invalid) return;
  this.isSaving = true;
  const isEdit = !!this.addEditForm.value.saleInvoiceId;

  const formValue = this.addEditForm.value;

  const payload = {
    ...formValue,

    invoiceDate: this.formatDateForSave(formValue.invoiceDate),
    billTaxAmount: Number(formValue.billTaxAmount) || 0,
  billFreight: String(formValue.billFreight ?? '0'),
  advance: Number(formValue.advance) || 0,
 
    saleInvoiceDetails: formValue.saleInvoiceDetails.map((row: any) => ({
      ...row,
      qty: row.qty ? Number(row.qty) : 0
    }))
  };

  this.http.addEditData(ApiUrl.addEditSale, payload).subscribe({
    next: (res: any) => {

this.isSaving = false;
       if (res?.saleInvoiceId) {

          this.addEditForm.patchValue({
            saleInvoiceId:
              res.saleInvoiceId
          });

          console.log(
            'Saved Invoice ID:',
            res.saleInvoiceId
          );
        }
     
      const headingId = this.addEditForm.value.invoiceHeadingInt;
      const invoiceNo = payload.invoiceNo;

      // Save last invoice number
      if (!isEdit) {
        localStorage.setItem(
          `INV_${this.companyId}_${headingId}`,
          invoiceNo
        );
      }

      const message = isEdit
        ? 'Invoice updated successfully'
        : 'Invoice saved successfully';

      this.snackBar.open(message, 'Close', {
        duration: 3000
      });

      // ❌ REMOVE THIS
      // this.dialogRef.close(true);

      // Optional: mark form pristine
      this.addEditForm.markAsPristine();
this.showAddNewOption = true;

this.cdr.detectChanges();

setTimeout(() => {
  this.addNewButton?.nativeElement?.focus();
}, 100);

    },

    error: (err) => {
       this.isSaving = false;
      console.error('Save error:', err);

      this.snackBar.open(
        'Something went wrong while saving invoice',
        'Close',
        { duration: 4000 } 
      );
     
    }
  });
}
focusInvoiceHeading(): void {
  
  setTimeout(() => {
    const element = document.querySelector(
      '[formControlName="invoiceHeadingInt"]'
    ) as HTMLElement;

    element?.focus();
  }, 200);
}
onAddNewKeyDown(event: KeyboardEvent): void {
  if (event.key === 'Enter') {
    this.showAddNewOption = false;

    if (this.isEditMode) {
      this.switchToAddMode();
    } else {
      this.resetForm();
    }
  }
  //if direct //

//   if (event.key === 'Shift') {

//   event.preventDefault();

//   this.showAddNewOption = false;

//   this.openPdfModel();

//   return;
// }

  if (event.key === 'Shift') {

    event.preventDefault();

    this.showAddNewOption = false;

    setTimeout(() => {

      const pdfButton =
        document.getElementById(
          'pdfButton'
        ) as HTMLButtonElement | null;

      pdfButton?.focus();

    }, 0);

    return;
  }
}
switchToAddMode() {
this.isSaving = false;
  // Remove edit id
  this.categoryId = 0;
  this.isEditing = false;

  // reset full form
  this.addEditForm.reset();

  // clear rows
  this.saleInvoiceDetails.clear();

 
  this.addInvoiceDetailRow();

  // reset submit state
  this.submit = false;

  // hide transport manual
  this.showTransportManual = false;

  // default values
  this.addEditForm.patchValue({
    saleInvoiceId: 0,
    model: 'SaleInvoice',
    companyId: this.companyId,
    shipTo: 0,

    invoiceDate: this.formatDateForInput(new Date()),
    claimDate: new Date(),

    subTotal: 0,
    roundAndTotal: 0,
    taxableSale: 0,
    centralGst: 0,
    localGst: 0,
    tcs: 0,
    swachBharat: 0,

    value: 0,
    otherCharge: 0,
    value1: 0,
    otherCharge1: 0,
    extraAmount: 0
  });

  // Load last selected heading + next invoice no
  this.getInvoiceHeading();

  this.cdr.detectChanges();
  this.focusInvoiceHeading();
}

resetForm() {
this.isSaving = false;
  // reset full form
  this.addEditForm.reset();

  // clear invoice rows
  this.saleInvoiceDetails.clear();

  // add one empty row
  this.addInvoiceDetailRow();

  // reset submit state
  this.submit = false;

  // hide transport manual
  this.showTransportManual = false;
    this.focusInvoiceHeading();

  // load next invoice number
  if (!this.isEditing) {
    this.getInvoiceHeading();
  }

  // set default values again
  this.addEditForm.patchValue({
    saleInvoiceId: this.isEditing ? this.categoryId : 0,
    model: 'SaleInvoice',
    companyId: this.companyId,
    shipTo: 0,
    invoiceDate: this.formatDateForInput(new Date()),
    claimDate: new Date(),

    subTotal: 0,
    roundAndTotal: 0,
    taxableSale: 0,
    centralGst: 0,
    localGst: 0,
    tcs: 0,
    swachBharat: 0,

    value: 0,
    otherCharge: 0,
    value1: 0,
    otherCharge1: 0,
    extraAmount: 0
  });

  this.cdr.detectChanges();

}

calculateRoundOff(value: number): number {
  return Math.round(value || 0);
}





// onSubmit(): void {
//   this.submit = true;

//   if (this.addEditForm.invalid) return;

//   const isEdit = !!this.addEditForm.value.saleInvoiceId;

// const formValue = this.addEditForm.value;

// const payload = {
//   ...formValue,
//   invoiceDate: this.formatDateForSave(formValue.invoiceDate),
//   claimDate: this.formatDateForSave(formValue.claimDate)
// };
//   this.http.addEditData(ApiUrl.addEditSale, payload).subscribe({
//     next: () => {

//       const headingId = this.addEditForm.value.invoiceHeadingInt;
//       const invoiceNo = payload.invoiceNo;

//       // ✅ Save last invoice number (ADD mode only)
//       if (!isEdit) {
//         localStorage.setItem(`INV_${this.companyId}_${headingId}`, invoiceNo);
//       }

//       // ✅ Dynamic message
//       const message = isEdit
//         ? 'Invoice updated successfully'
//         : 'Invoice saved successfully';

//       this.snackBar.open(message, 'Close', { duration: 3000 });

//       this.dialogRef.close(true);
//     },

//     error: (err) => {
//       console.error(err);
//       this.snackBar.open(
//         isEdit ? 'Failed to update invoice' : 'Failed to save invoice',
//         'Close',
//         { duration: 3000 }
//       );
//     }
//   });
// }





get isEditMode(): boolean {
  return !!this.categoryId && this.categoryId > 0;
}






openGstVat(data?: any) {
  //  const dialogRef = this.dialog.open(AddEditGstVatMaster, {
  //     width: '500px',
  //     data: data || null
  //   });
  
  //   dialogRef.afterClosed().subscribe(result => {
  //     if (result) {
  //        this.getAllGSTVATData(); 
  //     }
  //   });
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
       this.getAllAccountData(); // reload list automatically
    }
  });
}

openInvouveHeadingMaster(data?: any) {
   const dialogRef = this.dialog.open(AddEditSaleHeading, {
     width: '500px',
     data: data || null
   });
 

  dialogRef.afterClosed().subscribe(result => {
    if (result) {
       this.getSaleHeading(); // reload list automatically
    }
  });
}



openItemMaster(data?: any) {
   const dialogRef = this.dialog.open(AddEditItemMaster, {
    width: '80vw',
    maxWidth: '1200px',
    data: data || null
  });

  dialogRef.afterClosed().subscribe(result => {
    if (result) {
       this.getAllItemData(); // reload list automatically
    }
  });
}


openTaxTable(data?: any) {
   const dialogRef = this.dialog.open(AddEditTaxTable, {
      width: '70vw',
      maxWidth: '1500px',
      data: data || null
    });
  
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
         this.getAllTaxTableData(); // reload list automatically
      }
    });
 
}


openTransport(data?: any) {
   const dialogRef = this.dialog.open(AddEditTransportMaster, {
      width: '500px',
      data: data || null
    });
  
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
         this.getAllTransportData(); // reload list automatically
      }
    });
 
}

addUnitShorcut(data?: any) {
  const dialogRef = this.dialog.open(AddEditUnitMaster, {
    width: '500px',
    data: data || null
  });

  dialogRef.afterClosed().subscribe(result => {
    if (result) {
       this.getAllUnit(); // reload list automatically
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


// openPdfModel() {
// const isLargeView = true; // your condition
//   const saleInvoiceId =
//     this.addEditForm.get(
//       'saleInvoiceId'
//     )?.value;

//   if (!saleInvoiceId) {
//     this.snackBar.open(
//       'Please save invoice first',
//       'Close',
//       { duration: 3000 }
//     );
//     return;
//   }

//   const dialogRef =
//     this.dialog.open(SalePdf, {
//       width: '70vw',
//       maxWidth: '1000px',
//        maxHeight: isLargeView ? '95vh' : '90vh',
//   height: isLargeView ? 'auto' : '800px',
//       data: {
//         saleInvoiceId: saleInvoiceId,
//          autoPrint: true // ✅ send flag
//       }
//     });

//   dialogRef
//     .afterClosed()
//     .subscribe(() => {
//       console.log(
//         'PDF Closed'
//       );
//     });
// }
onAddNewOverlayClick(): void {
  this.showAddNewOption = false;
  this.openPdfModel();
}

openPdfModel() {
  const saleInvoiceId =
    this.addEditForm.get('saleInvoiceId')?.value;

  if (!saleInvoiceId) {
    this.snackBar.open(
      'Please save invoice first',
      'Close',
      { duration: 2000 }
    );
    return;
  }

  this.dialog.open(SalePdf, {
    width: '1px',
    height: '1px',
    panelClass: 'hidden-dialog',
    backdropClass: 'transparent-backdrop',
    data: {
      saleInvoiceId,
      autoPrint: true
    }
  });
}


@HostListener('document:keydown', ['$event'])
onLeftArrowBack(
  event: KeyboardEvent,
  sourceElement?: HTMLElement
): void {

  if (event.key !== 'ArrowLeft') {
    return;
  }

  const active =
    sourceElement ||
    (document.activeElement as HTMLElement | null);

  if (!active) {
    return;
  }

  // =====================================================
  // DO NOT HANDLE TEXTAREA
  // =====================================================
  if (active instanceof HTMLTextAreaElement) {
    return;
  }

  // =====================================================
  // SIMPLE TEXT / NUMBER / DATE INPUT
  // =====================================================
  if (active instanceof HTMLInputElement) {

    // Don't handle disabled/readonly/hidden
    if (
      active.disabled ||
      active.readOnly ||
      active.type === 'hidden' ||
      active.tabIndex === -1
    ) {
      return;
    }

    // Don't interfere with ngx-mat-select-search
    if (
      active.closest(
        '.mat-mdc-select-panel, .mat-select-panel'
      )
    ) {
      return;
    }

    // ===================================================
    // FIND ALL SIMPLE INPUTS ON PAGE
    // ===================================================

    const inputs = Array.from(
      document.querySelectorAll('input')
    ) as HTMLInputElement[];

    const validInputs = inputs.filter(input => {

      if (
        input.disabled ||
        input.readOnly ||
        input.type === 'hidden' ||
        input.tabIndex === -1
      ) {
        return false;
      }

      // Don't include mat-select search
      if (
        input.closest(
          '.mat-mdc-select-panel, .mat-select-panel'
        )
      ) {
        return false;
      }

      // Don't include invisible inputs
      if (
        input.offsetParent === null
      ) {
        return false;
      }

      return true;
    });

    // ===================================================
    // CURRENT INPUT INDEX
    // ===================================================

    const currentIndex =
      validInputs.indexOf(active);

    if (currentIndex === -1) {
      return;
    }

    // ===================================================
    // FIRST INPUT -> NOTHING
    // ===================================================

    if (currentIndex === 0) {
      return;
    }

    // ===================================================
    // PREVIOUS TEXTBOX
    // ===================================================

    const previousInput =
      validInputs[currentIndex - 1];

    if (!previousInput) {
      return;
    }

    // ===================================================
    // STOP DEFAULT
    // ===================================================

    event.preventDefault();
    event.stopPropagation();

    // ===================================================
    // FOCUS PREVIOUS
    // ===================================================

    setTimeout(() => {

      previousInput.focus();

      // Put cursor at end
      if (
        previousInput.type !== 'number'
      ) {

        try {

          const length =
            previousInput.value?.length || 0;

          previousInput.setSelectionRange(
            length,
            length
          );

        } catch {
          // Ignore
        }
      }

    }, 50);

    return;
  }

  // =====================================================
  // YOUR MAT-SELECT / TABLE LOGIC CAN CONTINUE BELOW
  // =====================================================

  // ... existing code ...
}
// =========================================================
// ITEM SEARCH LEFT ARROW
// =========================================================
onRemarksLeftArrow(event: KeyboardEvent, index: number): void {

  if (event.key !== 'ArrowLeft') {
    return;
  }

  event.preventDefault();
  event.stopPropagation();

  console.log('REMARKS LEFT ARROW:', index);

  // =====================================================
  // FIND ITEM MAT-SELECT
  // =====================================================

  const itemSelect = document.getElementById(
    'itemSelect' + index
  ) as HTMLElement | null;

  console.log('ITEM ELEMENT:', itemSelect);

  if (!itemSelect) {
    console.log(
      'ITEM SELECT NOT FOUND:',
      'itemSelect' + index
    );
    return;
  }

  // =====================================================
  // CLOSE ANY OPEN MAT-SELECT
  // =====================================================

  const openSelects = Array.from(
    document.querySelectorAll(
      'mat-select[aria-expanded="true"]'
    )
  ) as HTMLElement[];

  openSelects.forEach(select => {

    select.blur();

  });

  // =====================================================
  // FOCUS ITEM MAT-SELECT ITSELF
  // =====================================================

  setTimeout(() => {

    itemSelect.focus();

    console.log(
      'ITEM FOCUS RESULT:',
      document.activeElement
    );

  }, 100);
}
// =========================================================
// TAX SEARCH ARROW LEFT
// Tax Search -> Discount Amount
// If Discount is hidden -> Previous Visible Input
// =========================================================
// =========================================================
// TAX DROPDOWN ARROW LEFT
// Works when dropdown is OPEN or CLOSED
// =========================================================

onTaxSearchKeyDown(
  event: KeyboardEvent,
  rowIndex: number
): void {

  if (event.key !== 'ArrowLeft') {
    return;
  }

  event.preventDefault();
  event.stopPropagation();

  this.goBackFromTax(rowIndex);
}


// =========================================================
// TAX MAT-SELECT ARROW LEFT
// Use this when TAX DROPDOWN IS CLOSED
// =========================================================

onTaxSelectKeyDown(
  event: KeyboardEvent,
  rowIndex: number
): void {

  if (event.key !== 'ArrowLeft') {
    return;
  }

  event.preventDefault();
  event.stopPropagation();

  // CLOSE TAX DROPDOWN
  this.closeTaxDropdown(rowIndex);

  // WAIT FOR DROPDOWN TO CLOSE
  setTimeout(() => {

    this.goBackFromTax(rowIndex);

  }, 50);
}

private closeTaxDropdown(
  rowIndex: number
): void {

  const taxSelect =
    this.taxSelects?.toArray()[rowIndex];

  if (!taxSelect) {

    console.log(
      'ARROW LEFT: TAX SELECT NOT FOUND',
      rowIndex
    );

    return;
  }

  console.log(
    'ARROW LEFT: CLOSING TAX DROPDOWN',
    rowIndex
  );

  taxSelect.close();
}


// =========================================================
// COMMON TAX BACK LOGIC
// =========================================================

// =========================================================
// GO BACK FROM TAX
// Tax -> discAmt / discPer / mRate / rate
// If those are hidden -> previous visible input
// =========================================================

// =========================================================
// GO BACK FROM TAX
//
// Tax Search -> discAmt
// If discAmt hidden -> discPer
// If discPer hidden -> mRate
// If mRate hidden -> rate
// If all hidden -> previous visible compact input
// =========================================================


private goBackFromTax(
  rowIndex: number
): void {

  console.log(
    'ARROW LEFT TAX ROW:',
    rowIndex
  );

  // =======================================================
  // STOP CURRENT TAX SEARCH
  // =======================================================

  const active =
    document.activeElement as HTMLElement | null;

  console.log(
    'ARROW LEFT ACTIVE:',
    active
  );

  // =======================================================
  // CLOSE TAX DROPDOWN
  // =======================================================

  this.closeArrowLeftMatSelect();

  // =======================================================
  // GET ALL SALE ROWS
  // =======================================================

const rows = Array.from(
  document.querySelectorAll(
    'table tbody[formArrayName="saleInvoiceDetails"] tr'
  )
) as HTMLElement[];

const row = rows[rowIndex];

if (!row) {
  return;
}

  // =======================================================
  // POSSIBLE PREVIOUS CONTROLS
  //
  // CHECK IN THIS ORDER
  //
  // discAmt
  // discPer
  // mRate
  // rate
  // =======================================================

  const controlNames = [
    'discAmt',
    'discPer',
    'mRate',
    'rate'
  ];

  let previousInput:
    HTMLInputElement | null = null;

  // =======================================================
  // GET ALL INPUTS GLOBALLY
  // =======================================================

  const allInputs =
    Array.from(
      document.querySelectorAll(
        'input'
      )
    ) as HTMLInputElement[];

  console.log(
    'ARROW LEFT ALL INPUTS:',
    allInputs
  );

  // =======================================================
  // FIND CONTROL USING ROW
  // =======================================================

  for (
    const controlName of controlNames
  ) {

    const matchingInputs =
      allInputs.filter(
        input => {

          return (
            input.getAttribute(
              'formcontrolname'
            ) === controlName
          );
        }
      );

    console.log(
      `ARROW LEFT ${controlName} ALL:`,
      matchingInputs
    );

    // =====================================================
    // MATCH CURRENT ROW
    // =====================================================

    let input =
      matchingInputs.find(
        item =>
          item.closest('tr') === row
      ) || null;

    // =====================================================
    // IF ROW MATCH FAILS
    // MATCH USING ROW INDEX
    // =====================================================

    if (!input) {

      input =
        matchingInputs[rowIndex] ||
        null;
    }

    console.log(
      `ARROW LEFT ${controlName} CURRENT:`,
      input
    );

    // =====================================================
    // CHECK VISIBLE
    // =====================================================

    if (
      input &&
      this.isArrowLeftVisibleInput(
        input
      )
    ) {

      previousInput =
        input;

      console.log(
        `ARROW LEFT -> ${controlName}`,
        previousInput
      );

      break;
    }
  }

  // =======================================================
  // IF NONE FOUND
  //
  // FIND ALL VISIBLE COMPACT INPUTS
  // IN CURRENT ROW
  // =======================================================

  if (!previousInput) {

    console.log(
      'ARROW LEFT: DISCOUNT/RATE CONTROLS NOT AVAILABLE'
    );

    // =====================================================
    // ALL COMPACT INPUTS
    // =====================================================

    const compactInputs =
      Array.from(
        document.querySelectorAll(
          'input.compact-input'
        )
      ) as HTMLInputElement[];

    console.log(
      'ARROW LEFT COMPACT INPUTS:',
      compactInputs
    );

    // =====================================================
    // CURRENT ROW INPUTS
    // =====================================================

    const currentRowInputs =
      compactInputs.filter(
        input => {

          // -----------------------------------------------
          // SEARCH INPUT
          // -----------------------------------------------

          if (
            input.classList.contains(
              'mat-select-search-input'
            )
          ) {
            return false;
          }

          // -----------------------------------------------
          // OVERLAY INPUT
          // -----------------------------------------------

          if (
            input.closest(
              '.mat-mdc-select-panel, .mat-select-panel'
            )
          ) {
            return false;
          }

          // -----------------------------------------------
          // STATE
          // -----------------------------------------------

          if (
            input.type === 'hidden' ||
            input.disabled ||
            input.readOnly ||
            input.tabIndex === -1
          ) {
            return false;
          }

          // -----------------------------------------------
          // ROW
          // -----------------------------------------------

          return (
            input.closest('tr') === row
          );
        }
      );

    console.log(
      'ARROW LEFT CURRENT ROW INPUTS:',
      currentRowInputs
    );

    // =====================================================
    // FILTER ACTUALLY VISIBLE
    // =====================================================

    const visibleRowInputs =
      currentRowInputs.filter(
        input => {

          const rect =
            input.getBoundingClientRect();

          return (
            rect.width > 0 &&
            rect.height > 0
          );
        }
      );

    console.log(
      'ARROW LEFT VISIBLE ROW INPUTS:',
      visibleRowInputs
    );

    // =====================================================
    // LAST VISIBLE INPUT
    // =====================================================

    if (
      visibleRowInputs.length > 0
    ) {

      previousInput =
        visibleRowInputs[
          visibleRowInputs.length - 1
        ];

      console.log(
        'ARROW LEFT -> PREVIOUS VISIBLE INPUT:',
        previousInput
      );
    }
  }

  // =======================================================
  // NOTHING FOUND
  // =======================================================

  if (!previousInput) {

    console.log(
      'ARROW LEFT: NOTHING TO GO BACK TO'
    );

    return;
  }

  // =======================================================
  // CLOSE DROPDOWN AGAIN
  // =======================================================

  this.closeArrowLeftMatSelect();

  // =======================================================
  // FOCUS PREVIOUS CONTROL
  // =======================================================

  setTimeout(() => {

    previousInput!.focus();

    this.moveArrowLeftCursorToEnd(
      previousInput!
    );

    console.log(
      'ARROW LEFT FINAL ACTIVE:',
      document.activeElement
    );

  }, 150);
}


// =========================================================
// CHECK VISIBLE INPUT
// =========================================================

private isArrowLeftVisibleInput(
  input: HTMLInputElement
): boolean {

  // -------------------------------------------------------
  // NEVER SEARCH INPUT
  // -------------------------------------------------------

  if (
    input.classList.contains(
      'mat-select-search-input'
    )
  ) {
    return false;
  }

  // -------------------------------------------------------
  // NEVER OVERLAY INPUT
  // -------------------------------------------------------

  if (
    input.closest(
      '.mat-mdc-select-panel, .mat-select-panel'
    )
  ) {
    return false;
  }

  // -------------------------------------------------------
  // INPUT STATE
  // -------------------------------------------------------

  if (
    input.type === 'hidden' ||
    input.disabled ||
    input.readOnly ||
    input.tabIndex === -1
  ) {
    return false;
  }

  // -------------------------------------------------------
  // ACTUAL VISIBILITY
  // -------------------------------------------------------

  const rect =
    input.getBoundingClientRect();

  return (
    rect.width > 0 &&
    rect.height > 0
  );
}


// =========================================================
// CLOSE OPEN MAT SELECT
// =========================================================

private closeArrowLeftMatSelect(): void {

  // =======================================================
  // FIND OPEN MAT SELECT TRIGGER
  // =======================================================

  const openTriggers =
    Array.from(
      document.querySelectorAll(
        '.mat-mdc-select-trigger[aria-expanded="true"], ' +
        '.mat-select-trigger[aria-expanded="true"]'
      )
    ) as HTMLElement[];

  console.log(
    'ARROW LEFT OPEN TRIGGERS:',
    openTriggers
  );

  // =======================================================
  // BLUR OPEN TRIGGERS
  // =======================================================

  openTriggers.forEach(
    trigger => {

      trigger.blur();

    }
  );

  // =======================================================
  // BLUR TAX SEARCH INPUT
  // =======================================================

  const active =
    document.activeElement as HTMLElement | null;

  if (
    active &&
    active.classList.contains(
      'mat-select-search-input'
    )
  ) {

    active.blur();
  }
}


// =========================================================
// MOVE CURSOR TO END
// =========================================================

private moveArrowLeftCursorToEnd(
  control: HTMLElement
): void {

  if (
    control instanceof HTMLInputElement &&
    control.type !== 'number'
  ) {

    try {

      const length =
        control.value?.length || 0;

      control.setSelectionRange(
        length,
        length
      );

    } catch {

      // Ignore

    }
  }
}

}

