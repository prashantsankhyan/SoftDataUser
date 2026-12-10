
import { CommonModule } from '@angular/common';
import {
  Component,
  Inject,
  ChangeDetectorRef,
  HostListener,
  OnInit
} from '@angular/core';

import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  MAT_DIALOG_DATA,
  MatDialogRef
} from '@angular/material/dialog';

import { MatSnackBar } from '@angular/material/snack-bar';
import { MaterialModule } from '../../../material.module';
import { AllApiService } from '../../../_core/_service/all-api.service';
import { ApiUrl } from '../../../_core/apiUrl';

@Component({
  selector: 'app-add-edit-payment-receipt-heading',
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    FormsModule
  ],
  templateUrl: './add-edit-payment-receipt-heading.html',
  styleUrl: './add-edit-payment-receipt-heading.scss',
})
export class AddEditPaymentReceiptHeading implements OnInit {

  isSaving = false;
  showSpiner = false;
  submit = false;

  companyId: any;
  userName: any;
  categoryId = 0;

  addEditForm!: FormGroup;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private http: AllApiService,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef,
    public dialogRef: MatDialogRef<AddEditPaymentReceiptHeading>
  ) {}

  ngOnInit(): void {

    const user = JSON.parse(
      localStorage.getItem('loggedUser') || '{}'
    );

    this.companyId = user.companyId;
    this.userName = user.username;

    this.categoryId =
      this.data?.paymentReceiptHeadingId || 0;

    this.makeForm();

    if (this.categoryId > 0) {
      this.updateData();
    }
  }

  makeForm() {
    this.addEditForm = this.fb.group({

      paymentReceiptHeadingId: [this.categoryId],

      companyId: [
        this.companyId,
        Validators.required
      ],

      invoiceHeading: [
        '',
        Validators.required
      ],

      prefix: [''],

      suffix: [''],

      startingNumber: [null],

      currentNumber: [0],

      permission: [1, Validators.required]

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
  updateData(): void {

    this.showSpiner = true;

    this.http
      .getAllDataId(
        ApiUrl.editPaymentreacedpitHeading,
        this.categoryId
      )
      .subscribe({

        next: (res: any) => {

          // API may return object directly or inside data
          const data = res?.data || res;

          if (data) {

            this.addEditForm.patchValue({

              paymentReceiptHeadingId:
                data.paymentReceiptHeadingId,

              companyId: data.companyId,

              invoiceHeading: data.invoiceHeading,

              prefix: data.prefix,

              suffix: data.suffix,

              startingNumber: data.startingNumber,

              currentNumber: data.currentNumber,

              permission: data.permission

            });

          }

          this.showSpiner = false;
          this.cdr.detectChanges();
        },

        error: (err: any) => {

          console.error(err);

          this.showSpiner = false;

          this.snackBar.open(
            err?.error?.message || 'Unable to load data',
            'Close',
            { duration: 3000 }
          );

          this.cdr.detectChanges();
        }

      });
  }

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

    if (event.key !== 'Enter') {
      return;
    }

    const target = event.target as HTMLElement;

    if (
      target.tagName === 'TEXTAREA' &&
      event.shiftKey
    ) {
      return;
    }

    event.preventDefault();

    const form = target.closest('form');

    if (!form) return;

    const elements = Array.from(
      form.querySelectorAll(
        `
        input:not([disabled]),
        textarea:not([disabled]),
        select:not([disabled]),
        button:not([disabled]),
        .mat-mdc-select-trigger,
        [tabindex]
        `
      )
    ).filter(
      (el: any) =>
        el.offsetParent !== null &&
        !el.hasAttribute('readonly')
    ) as HTMLElement[];

    const index = elements.indexOf(target);

    if (index > -1 && index < elements.length - 1) {
      elements[index + 1].focus();
    } else {
      this.onSubmit();
    }
  }


onSubmit() {

  this.submit = true;

  if (this.addEditForm.invalid || this.isSaving) {
    this.addEditForm.markAllAsTouched();
    this.cdr.detectChanges();
    return;
  }

  this.isSaving = true;
  this.showSpiner = true;
  this.cdr.detectChanges();

  const formData = {
    ...this.addEditForm.value,

    paymentReceiptHeadingId:
      Number(this.addEditForm.value.paymentReceiptHeadingId),

    companyId: Number(this.companyId),

    startingNumber:
      this.addEditForm.value.startingNumber === '' ||
      this.addEditForm.value.startingNumber === null
        ? 0
        : Number(this.addEditForm.value.startingNumber),

    currentNumber:
      this.addEditForm.value.currentNumber === '' ||
      this.addEditForm.value.currentNumber === null
        ? 0
        : Number(this.addEditForm.value.currentNumber),

    permission:
      this.addEditForm.value.permission === '' ||
      this.addEditForm.value.permission === null
        ? 1
        : Number(this.addEditForm.value.permission)
  };

  this.http.addEditData(
    ApiUrl.addEditPaymentReceiptHeading,
    formData
  ).subscribe({

    next: (res: any) => {

      if (res?.success === 1) {

        this.snackBar.open(
          res.message || 'Payment Receipt Heading saved successfully.',
          'Close',
          { duration: 3000 }
        );

        this.dialogRef.close(true);

      } else {

        this.isSaving = false;
        this.showSpiner = false;
        this.cdr.detectChanges();

        this.snackBar.open(
          res?.message || 'Failed to save Payment Receipt Heading.',
          'Close',
          { duration: 3000 }
        );

      }
    },

    error: (err: any) => {

      this.isSaving = false;
      this.showSpiner = false;
      this.cdr.detectChanges();

      this.snackBar.open(
        err?.error?.message || 'Failed to save Payment Receipt Heading.',
        'Close',
        { duration: 3000 }
      );

    }

  });
}


  get isEditMode(): boolean {
    return this.categoryId > 0;
  }

  get f() {
    return this.addEditForm.controls;
  }

  closeModel(): void {
    this.dialogRef.close();
  }
}
