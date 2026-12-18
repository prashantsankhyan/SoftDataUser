import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  ViewChild,
  ElementRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { MatDialog } from '@angular/material/dialog';

import { Subscription, finalize } from 'rxjs';

import { NgxPrintModule } from 'ngx-print';
import * as ExcelJS from 'exceljs';
import * as FileSaver from 'file-saver';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import { MaterialModule } from '../../../material.module';
import { AllApiService } from '../../../_core/_service/all-api.service';
import { ApiUrl } from '../../../_core/apiUrl';

import { AddEditAccount } from '../../account-master/add-edit-account/add-edit-account';
import { AddEditSale } from '../../sale-master/add-edit-sale/add-edit-sale';
import { AddEditPaymentReceipt } from '../../payment-receipt/add-edit-payment-receipt/add-edit-payment-receipt';
import { AddEditJournalVoucher } from '../../journal-voucher/add-edit-journal-voucher/add-edit-journal-voucher';
import { AddEditCreditNote } from '../../credit-note/add-edit-credit-note/add-edit-credit-note';
import { AddEditDabitNote } from '../../dabit-note/add-edit-dabit-note/add-edit-dabit-note';
import { AddEditPurchaseMaster } from '../../purchase-master/add-edit-purchase-master/add-edit-purchase-master';
@Component({
  selector: 'app-all-lager',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    FormsModule,
    NgxPrintModule
  ],
  templateUrl: './all-lager.html',
  styleUrl: './all-lager.scss'
})
export class AllLager implements OnInit, OnDestroy {

@ViewChild('accountInput')
accountInput!: ElementRef<HTMLInputElement>;

@ViewChild(MatAutocompleteTrigger)
accountTrigger!: MatAutocompleteTrigger;

  showSpinner = false;

  companyId: any;
  permission: any;

  searchText = '';
  accountSearchText: any = '';
  ledgerSearchText = '';

  listOfData: any[] = [];
  originalList: any[] = [];

  selectedAccount: any = null;

  listOfReceiptData: any[] = [];
  filteredLedgerData: any[] = [];

  openingBalance = 0;
  openingType = '';

  closingBalance = 0;
  closingType = '';

  accountName = '';
  _id: any = 0;

  totalCR = 0;
  totalDR = 0;
  grandTotal = 0;

  fromDate = '';
  toDate = '';

  selectedAccountId: number | null = null;

  showItemDetails = false;
  showAllDetails = false;

  private subscriptions = new Subscription();

  constructor(
    private api: AllApiService,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.getLoggedUser();
    this.getPermissions();
    this.getAllData();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();

    this.showItemDetails = false;
    this.showAllDetails = false;
  }

  // =====================================================
// AUTO FOCUS ACCOUNT SEARCH
// =====================================================

focusAccountSearch(): void {

  setTimeout(() => {

    if (!this.accountInput?.nativeElement) {
      return;
    }

    // Focus account search input.
    this.accountInput.nativeElement.focus();

    // Open autocomplete dropdown.
    this.accountTrigger?.openPanel();

    this.cdr.detectChanges();

  }, 200);

}

  // =====================================================
  // USER DETAILS
  // =====================================================
getLoggedUser(): any {

  const user = localStorage.getItem('loggedUser');

  let loggedUser: any = {};

  try {
    loggedUser = user ? JSON.parse(user) : {};
  } catch (error) {
    console.error('Logged user JSON error:', error);
  }

  this.companyId = loggedUser?.companyId;

  return loggedUser;
}

getPermissions(): void {
  this.permission = localStorage.getItem('permissions');
}

  // =====================================================
  // COMMON ACCOUNT ID
  // =====================================================

getAccountId(account: any): number {

  return Number(
    account?._id ||
    account?.id ||
    account?.accountID ||
    account?.AccountId ||
    account?.accountId ||
    0
  );
}

  // =====================================================
  // GET ALL ACCOUNTS
  // =====================================================



// =====================================================
  // GET ALL ACCOUNTS
  // =====================================================

getAllData(): void {

  if (this.companyId == null) {

    console.error('CompanyId is not available');

    this.listOfData = [];
    this.originalList = [];

    this.showSpinner = false;

    this.cdr.markForCheck();

    return;
  }

  this.showSpinner = true;

  this.cdr.markForCheck();

  const sub = this.api
    .getAllDataId(ApiUrl.listOfAccount, this.companyId)
    .pipe(
      finalize(() => {

        this.showSpinner = false;

        this.cdr.markForCheck();

      })
    )
    .subscribe({

      next: (res: any) => {

        try {

          const accounts = Array.isArray(res?.data)
            ? res.data
            : Array.isArray(res)
              ? res
              : [];

          this.originalList = accounts

            .filter((x: any) =>

              Number(x.companyId) === 0 ||

              Number(x.companyId) === Number(this.companyId)

            )

            .sort((a: any, b: any) =>

              String(a.accountName || '').localeCompare(
                String(b.accountName || '')
              )

            );

          this.listOfData = [...this.originalList];
          if (this.listOfData.length > 0) {
  this.focusAccountSearch();
}

          // Open autocomplete after account list loads.
          if (this.listOfData.length > 0) {

            setTimeout(() => {

              this.accountTrigger?.openPanel();

              this.cdr.markForCheck();

            }, 150);

          }

        } catch (error) {

          console.error('Account List Processing Error:', error);

          this.listOfData = [];
          this.originalList = [];

        }

        this.cdr.markForCheck();

      },

      error: (err: any) => {

        console.error('Account API Error:', err);

        this.listOfData = [];
        this.originalList = [];

        this.cdr.markForCheck();

      }

    });

  this.subscriptions.add(sub);
}
  
 


  // =====================================================
  // ACCOUNT SEARCH
  // =====================================================


applyFilter(): void {

  const isObject =
    this.accountSearchText !== null &&
    typeof this.accountSearchText === 'object';

  const text = (

    typeof this.accountSearchText === 'string'
      ? this.accountSearchText
      : this.accountSearchText?.accountName || ''

  ).trim().toLowerCase();

  // User starts typing again.
  if (!isObject && this.selectedAccount) {

    this.selectedAccount = null;

    this.clearLedgerData();

  }

  // Empty search: show all accounts.
  if (!text) {

    this.listOfData = [...this.originalList];

    if (!isObject) {

      this.selectedAccount = null;

      this.clearLedgerData();

    }

    return;
  }

  // Filter accounts.
  this.listOfData = this.originalList.filter((item: any) =>

    String(item.accountName || '')
      .toLowerCase()
      .includes(text)

  );

}

displayAccount(account: any): string {

  if (typeof account === 'string') {
    return account;
  }

  return account?.accountName || '';

}

  // =====================================================
  // SELECT ACCOUNT
  // =====================================================

onSelectAccount(account: any): void {

  if (!account) {
    return;
  }

  this.selectedAccount = account;

  this.selectedAccountId = this.getAccountId(account);

  this.accountSearchText = account.accountName || '';

  // Close autocomplete.
  this.accountTrigger?.closePanel();

  // Reset ledger search.
  this.ledgerSearchText = '';

  // Load selected account ledger.
  if (this.selectedAccountId > 0) {

    this.getPaymentReceiptDataByAccountId(
      this.selectedAccountId
    );

  } else {

    this.clearLedgerData();

  }

  this.cdr.markForCheck();
}

  // =====================================================
  // CLEAR LEDGER DATA
  // =====================================================

clearLedgerData(): void {

  this.listOfReceiptData = [];
  this.filteredLedgerData = [];

  this.openingBalance = 0;
  this.openingType = '';

  this.accountName = '';
  this._id = 0;

  this.closingBalance = 0;
  this.closingType = '';

  this.totalCR = 0;
  this.totalDR = 0;
  this.grandTotal = 0;

}

  // =====================================================
  // TRACK BY
  // =====================================================
trackByItem(index: number, item: any): any {
  return item.DetailId ?? index;
}

trackByGST(index: number, gst: any): any {
  return `${gst.TaxableValueId}_${gst.Narration}_${index}`;
}

trackByLedger(index: number, item: any): any {
  return `${item.SourceType}_${item.RefId ?? index}`;
}

  // =====================================================
  // LEDGER ROW CLICK
  // =====================================================

  onLedgerRowClick(item: any): void {

    if (!item) {
      return;
    }

    if (String(item.SourceType || '').toUpperCase() === 'OPENING') {
      return;
    }

    this.addEditPayment(item);
  }

  // =====================================================
  // VOUCHER CSS CLASS
  // =====================================================

  getVoucherClass(item: any): string {

    const sourceType = String(
      item?.SourceType || ''
    ).toUpperCase();

    switch (sourceType) {

      case 'SALE':
        return 'voucher-sale';

      case 'PURCHASE':
        return 'voucher-purchase';

      case 'CREDITNOTE':
      case 'CREDIT NOTE':
        return 'voucher-credit';

      case 'DEBITNOTE':
      case 'DEBIT NOTE':
        return 'voucher-debit';

      case 'JOURNAL':
        return 'voucher-journal';

      case 'PAYMENTRECEIPT':
      case 'PAYMENT':
      case 'RECEIPT':
        return 'voucher-payment';

      default:
        return '';
    }
  }

  // =====================================================
  // LEDGER SEARCH
  // =====================================================

onLedgerSearchChange(): void {

  const search = (this.ledgerSearchText || '')
    .trim()
    .toLowerCase();

  if (!search) {

    this.filteredLedgerData = [
      ...this.listOfReceiptData
    ];

    return;
  }

  this.filteredLedgerData = this.listOfReceiptData.filter(
    (item: any) => {

      const narration = String(
        item.Narration || item.Particulars || ''
      ).toLowerCase();

      const voucherNo = String(
        item.VoucherNo || ''
      ).toLowerCase();

      const voucherType = String(
        item.VoucherType || item.SourceType || ''
      ).toLowerCase();

      return (
        narration.includes(search) ||
        voucherNo.includes(search) ||
        voucherType.includes(search)
      );

    }
  );

}

clearLedgerSearch(): void {

  this.ledgerSearchText = '';

  this.filteredLedgerData = [
    ...this.listOfReceiptData
  ];

}



  applyLedgerFilter(): void {

      if (!this.selectedAccount) {

        alert('Please select account first.');

        return;
      }

      const id = this.getAccountId(this.selectedAccount);

      if (!id) {

        alert('Invalid account selected.');

        return;
      }

      this.getPaymentReceiptDataByAccountId(id);
    }

  clearLedgerFilter(): void {

    this.ledgerSearchText = '';
    this.fromDate = '';
    this.toDate = '';

    if (this.selectedAccount) {

      const id = this.getAccountId(this.selectedAccount);

      if (id) {
        this.getPaymentReceiptDataByAccountId(id);
      }

    }
  }

  // =====================================================
  // DATE CONVERSION
  // =====================================================

  convertToApiDate(date: string): string | null {

    if (!date) {
      return null;
    }

    const parts = date.split('-');

    if (parts.length !== 3) {
      return null;
    }

    const [dd, mm, yyyy] = parts;

    if (
      dd.length !== 2 ||
      mm.length !== 2 ||
      yyyy.length !== 4
    ) {
      return null;
    }

    const day = Number(dd);
    const month = Number(mm);
    const year = Number(yyyy);

    const checkDate = new Date(year, month - 1, day);

    if (
      checkDate.getFullYear() !== year ||
      checkDate.getMonth() !== month - 1 ||
      checkDate.getDate() !== day
    ) {
      return null;
    }

    return `${yyyy}-${mm}-${dd}`;
  }

  formatDateInput(type: 'from' | 'to'): void {

    let value = type === 'from'
      ? this.fromDate
      : this.toDate;

    if (!value) {
      return;
    }

    let digits = value.replace(/\D/g, '');

    if (digits.length > 8) {
      digits = digits.substring(0, 8);
    }

    let formatted = '';

    if (digits.length >= 2) {
      formatted += digits.substring(0, 2);
    } else {
      formatted = digits;
    }

    if (digits.length >= 3) {
      formatted += '-' + digits.substring(2, 4);
    }

    if (digits.length > 4) {
      formatted += '-' + digits.substring(4, 8);
    }

    if (type === 'from') {
      this.fromDate = formatted;
    } else {
      this.toDate = formatted;
    }
  }

  // =====================================================
  // GET FULL LEDGER DETAILS
  // =====================================================


// =====================================================
  // GET FULL LEDGER DETAILS
  // =====================================================

 getPaymentReceiptDataByAccountId(id: number): void {

  if (!id || id <= 0) {

    this.clearLedgerData();

    this.showSpinner = false;

    this.cdr.markForCheck();

    return;
  }

  this.showSpinner = true;

  this.cdr.markForCheck();

  const params = {

    searchText: this.ledgerSearchText?.trim() || null,

    fromDate: this.convertToApiDate(this.fromDate),

    toDate: this.convertToApiDate(this.toDate)

  };

  const sub = this.api

    .getWithParams(`${ApiUrl.modifiedLedger}/${id}`, params)

    .pipe(

      finalize(() => {

        this.showSpinner = false;

        this.cdr.markForCheck();

      })

    )

    .subscribe({

      next: (res: any) => {

        try {

          let ledger = res?.data;

          if (typeof ledger === 'string') {

            ledger = JSON.parse(ledger);

          }

          if (
            !res?.success ||
            !ledger ||
            typeof ledger !== 'object'
          ) {

            this.clearLedgerData();

            return;
          }

          // Account information.
          this._id = Number(ledger?._id ?? id);

          this.accountName =
            ledger?.accountName ||
            this.selectedAccount?.accountName ||
            '';

          // Opening balance.
          this.openingBalance = Number(
            ledger?.opBalance ?? 0
          );

          this.openingType = String(
            ledger?.openingBalanceType || ''
          ).toUpperCase();

          // Closing balance.
          this.closingBalance = Number(
            ledger?.clsBalance ?? 0
          );

          this.closingType = String(
            ledger?.closingBalanceType || ''
          ).toUpperCase();

          // Ledger transactions.
          this.listOfReceiptData = Array.isArray(
            ledger?.Details
          )
            ? ledger.Details
            : [];

          this.filteredLedgerData = [
            ...this.listOfReceiptData
          ];

          // Apply ledger search.
          this.onLedgerSearchChange();

          // Calculate totals only once.
          this.calculateTotals(
            this.listOfReceiptData
          );

        } catch (error) {

          console.error('Ledger Response Error:', error);

          this.clearLedgerData();

        }

      },

      error: (err: any) => {

        console.error('Ledger API Error:', err);

        this.clearLedgerData();

      }

    });

  this.subscriptions.add(sub);
}

  // =====================================================
  // CALCULATE TOTALS
  // =====================================================

calculateTotals(data: any[]): void {

  this.totalCR = 0;
  this.totalDR = 0;

  const opening = Number(this.openingBalance) || 0;

  if (this.openingType === 'CR') {

    this.totalCR += opening;

  } else if (this.openingType === 'DR') {

    this.totalDR += opening;

  }

  if (!Array.isArray(data)) {
    return;
  }

  data.forEach((item: any) => {

    const sourceType = String(
      item?.SourceType || ''
    ).toUpperCase();

    if (sourceType === 'OPENING') {
      return;
    }

    this.totalDR += Number(item?.Debit) || 0;

    this.totalCR += Number(item?.Credit) || 0;

  });

  this.grandTotal = this.totalDR + this.totalCR;

}

  // =====================================================
  // ABS VALUE
  // =====================================================

  getAbsValue(value: number): number {
    return Math.abs(Number(value) || 0);
  }

  // =====================================================
  // RESET ACCOUNT FILTER
  // =====================================================

resetFilter(): void {

  this.searchText = '';

  this.accountSearchText = '';

  this.ledgerSearchText = '';

  this.fromDate = '';

  this.toDate = '';

  this.listOfData = [
    ...this.originalList
  ];

  this.selectedAccount = null;

  this.selectedAccountId = null;

  this.clearLedgerData();
this.focusAccountSearch();
  // Reopen account dropdown.
  setTimeout(() => {

    this.accountTrigger?.openPanel();

  }, 100);

}

  // =====================================================
  // ADD / EDIT ACCOUNT
  // =====================================================

  addEditData(data?: any): void {

    const accountId = data?._id || this._id || 0;

    const dialogData = {
      ...data,
      id: accountId,
      _id: accountId
    };

    const dialogRef = this.dialog.open(AddEditAccount, {

      width: '95vw',
      maxWidth: '1500px',
      maxHeight: '100vh',

      data: dialogData

    });

   dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const selectedId = this.getAccountId(this.selectedAccount);
        if (selectedId) {
          this.getPaymentReceiptDataByAccountId(selectedId);
        }
      }
      this.cdr.markForCheck();
    });
  }

  // =====================================================
  // ADD / EDIT VOUCHER
  // =====================================================

    addEditPayment(data?: any): void {

      if (!data) {
        return;
      }

      const sourceType = String(
        data.SourceType || ''
      ).toUpperCase();

      const accountId = Number(
        data.AccountId ||
        this.getAccountId(this.selectedAccount)
      );

      let dialogRef: any;

      // SALE
      if (sourceType === 'SALE') {

        dialogRef = this.dialog.open(AddEditSale, {
          width: '95vw',
          maxWidth: '1500px',
          maxHeight: '100vh',
          data: {
            ...data,
            saleInvoiceId: data.RefId,
            id: data.RefId
          }
        });

      }

      // PURCHASE
      else if (sourceType === 'PURCHASE') {

        dialogRef = this.dialog.open(AddEditPurchaseMaster, {
          width: '95vw',
          maxWidth: '1500px',
          maxHeight: '100vh',
          data: {
            ...data,
            purchaseInvoiceId: data.RefId,
            id: data.RefId
          }
        });

      }

      // PAYMENT / RECEIPT
      else if (
        sourceType === 'PAYMENTRECEIPT' ||
        sourceType === 'PAYMENT' ||
        sourceType === 'RECEIPT'
      ) {

        dialogRef = this.dialog.open(AddEditPaymentReceipt, {
          width: '90vw',
          maxWidth: '1200px',
          maxHeight: '100vh',
          data: {
            ...data,
            PaymentReceiptId:
              data.PaymentReceiptId || data.RefId
          }
        });

      }

      // DEBIT NOTE
      else if (
        sourceType === 'DEBITNOTE' ||
        sourceType === 'DEBIT NOTE'
      ) {

        dialogRef = this.dialog.open(AddEditDabitNote, {
          width: '95vw',
          maxWidth: '1500px',
          maxHeight: '100vh',
          data: {
            ...data,
            dabitNoteId: data.RefId,
            id: data.RefId
          }
        });

      }

      // CREDIT NOTE
      else if (
        sourceType === 'CREDITNOTE' ||
        sourceType === 'CREDIT NOTE'
      ) {

        dialogRef = this.dialog.open(AddEditCreditNote, {
          width: '95vw',
          maxWidth: '1500px',
          maxHeight: '100vh',
          data: {
            ...data,
            creditNoteForPurchaseId: data.RefId,
            id: data.RefId
          }
        });

      }

      // JOURNAL
      else if (sourceType === 'JOURNAL') {

        dialogRef = this.dialog.open(AddEditJournalVoucher, {
          width: '90vw',
          maxWidth: '1300px',
          maxHeight: '100vh',
          data: {
            ...data,
            genralVoucherId: data.RefId,
            id: data.RefId
          }
        });

      }

      // OPENING
      else if (sourceType === 'OPENING') {

        alert('Opening Balance cannot be edited from here.');

        return;

      }

      else {

        alert(
          `${data.VoucherType || sourceType || 'This'} edit form is not connected.`
        );

        return;

      }

      if (dialogRef) {

        dialogRef.afterClosed().subscribe((result: any) => {

          if (result && accountId) {

            this.getPaymentReceiptDataByAccountId(accountId);

          }

        });

      }
    }
  // =====================================================
  // EXCEL DATE FORMAT
  // =====================================================

  formatExcelDate(date: any): string {

    if (!date) {
      return '';
    }

    const d = new Date(date);

    if (isNaN(d.getTime())) {
      return '';
    }

    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();

    return `${day}-${month}-${year}`;
  }

  // =====================================================
  // EXCEL BORDER
  // =====================================================

  applyBorder(row: any): void {

    row.eachCell((cell: any) => {

      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };

      cell.alignment = {
        vertical: 'middle'
      };

    });
  }

  // =====================================================
  // EXCEL EXPORT
  // =====================================================





async exportToExcel(): Promise<void> {

  if (!this.selectedAccount) {
    alert('Please select account first.');
    return;
  }

  try {

    const workbook = new ExcelJS.Workbook();

    workbook.creator = 'SOFT DATA';
    workbook.subject = 'Ledger Statement';
    workbook.title = 'Ledger Report';
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet('Ledger');

    const accountName = this.accountName || 'Account';

    // ==========================================
    // COLORS
    // ==========================================

    const colors = {
      navy: '26364A',
      headerBg: 'E8EEF6',
      headerText: '26364A',
      openingBg: 'F4F7FB',
      totalBg: 'E8EEF6',
      gstBg: 'FFFFFF',
      journalBg: 'FFFFFF',
      alternateBg: 'F8FAFC',
      border: 'E2E8F0',
      text: '263445',
      muted: '64748B',
      purple: '76539A',
      debit: 'FF2222',
      credit: '009944'
    };

    // ==========================================
    // SELECTED ACCOUNT ID
    // ==========================================

    const selectedAccountId = Number(
      typeof this.selectedAccount === 'object'
        ? this.selectedAccount.AccountId ??
          this.selectedAccount.accountId ??
          this.selectedAccount.id
        : this.selectedAccount
    );

    // ==========================================
    // PAGE SETTINGS
    // ==========================================

    worksheet.properties.defaultRowHeight = 21;

    worksheet.pageSetup = {
      paperSize: 9,
      orientation: 'landscape',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      horizontalCentered: true,
      verticalCentered: false,
      margins: {
        left: 0.25,
        right: 0.25,
        top: 0.5,
        bottom: 0.5,
        header: 0.2,
        footer: 0.2
      }
    };

    // ==========================================
    // HELPERS
    // ==========================================

    const toAmount = (value: any): number => {
      const amount = Number(value);
      return Number.isFinite(amount) ? amount : 0;
    };

    const applyBorder = (
      row: ExcelJS.Row,
      color: string = colors.border
    ): void => {

      row.eachCell({ includeEmpty: true }, (cell: any) => {

        cell.border = {
          top: {
            style: 'thin',
            color: { argb: color }
          },
          bottom: {
            style: 'thin',
            color: { argb: color }
          },
          left: {
            style: 'thin',
            color: { argb: color }
          },
          right: {
            style: 'thin',
            color: { argb: color }
          }
        };

      });

    };

    const styleRow = (
      row: ExcelJS.Row,
      options: {
        bg?: string;
        fontColor?: string;
        bold?: boolean;
        italic?: boolean;
        fontSize?: number;
        height?: number;
        borderColor?: string;
      } = {}
    ): void => {

      row.height = options.height ?? 21;

      row.eachCell({ includeEmpty: true }, (cell: any) => {

        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: {
            argb: options.bg || 'FFFFFF'
          }
        };

        cell.font = {
          name: 'Arial',
          size: options.fontSize ?? 10,
          bold: options.bold ?? false,
          italic: options.italic ?? false,
          color: {
            argb: options.fontColor || colors.text
          }
        };

        cell.alignment = {
          vertical: 'middle',
          horizontal: 'left',
          wrapText: true
        };

      });

      applyBorder(row, options.borderColor || colors.border);
    };

    // Merge Particulars columns B and C.
    // Used for main transaction and opening rows.
    const mergeParticulars = (row: ExcelJS.Row): void => {

      worksheet.mergeCells(
        row.number, 2,
        row.number, 3
      );

    };

    // ==========================================
    // COLUMN WIDTHS
    // ==========================================

    worksheet.columns = [

      { key: 'Date', width: 15 },
      { key: 'Particulars', width: 65 },
      { key: 'GSTAmount', width: 15 },
      { key: 'VchType', width: 23 },
      { key: 'Debit', width: 17 },
      { key: 'Credit', width: 17 },
      { key: 'Balance', width: 18 },
      { key: 'Type', width: 10 }

    ];

    // ==========================================
    // COMPANY TITLE
    // ==========================================

    worksheet.mergeCells('A1:H1');

    const titleCell = worksheet.getCell('A1');

    titleCell.value = 'SOFT DATA';

    titleCell.font = {
      name: 'Arial',
      size: 18,
      bold: true,
      color: { argb: colors.navy }
    };

    titleCell.alignment = {
      horizontal: 'center',
      vertical: 'middle'
    };

    worksheet.getRow(1).height = 32;

    // ==========================================
    // COMPANY DETAILS
    // ==========================================

    worksheet.mergeCells('A2:H2');

    worksheet.getCell('A2').value = 'Company Address';

    worksheet.getCell('A2').font = {
      name: 'Arial',
      size: 9,
      color: { argb: colors.muted }
    };

    worksheet.getCell('A2').alignment = {
      horizontal: 'center',
      vertical: 'middle'
    };

    worksheet.getRow(2).height = 18;

    worksheet.mergeCells('A3:H3');

    worksheet.getCell('A3').value =
      'GSTIN: __________          Mobile: __________';

    worksheet.getCell('A3').font = {
      name: 'Arial',
      size: 9,
      color: { argb: colors.muted }
    };

    worksheet.getCell('A3').alignment = {
      horizontal: 'center',
      vertical: 'middle'
    };

    worksheet.getRow(3).height = 18;

    // ==========================================
    // REPORT TITLE
    // ==========================================

    worksheet.mergeCells('A4:H4');

    worksheet.getCell('A4').value = 'LEDGER STATEMENT';

    worksheet.getCell('A4').font = {
      name: 'Arial',
      size: 13,
      bold: true,
      color: { argb: colors.navy }
    };

    worksheet.getCell('A4').alignment = {
      horizontal: 'center',
      vertical: 'middle'
    };

    worksheet.getRow(4).height = 26;

    // ==========================================
    // ACCOUNT AND PERIOD
    // ==========================================

    worksheet.mergeCells('A5:D5');

    worksheet.getCell('A5').value =
      `Account: ${accountName}`;

    worksheet.getCell('A5').font = {
      name: 'Arial',
      size: 10,
      bold: true,
      color: { argb: colors.text }
    };

    worksheet.mergeCells('E5:H5');

    worksheet.getCell('E5').value =
      `Period: ${this.fromDate || '-'} To ${this.toDate || '-'}`;

    worksheet.getCell('E5').font = {
      name: 'Arial',
      size: 10,
      color: { argb: colors.text }
    };

    worksheet.getCell('E5').alignment = {
      horizontal: 'right',
      vertical: 'middle'
    };

    worksheet.getRow(5).height = 24;

    // ==========================================
    // EMPTY SPACE
    // ==========================================

    worksheet.addRow([]);

    // ==========================================
    // TABLE HEADER
    // ==========================================

    const headerRow = worksheet.addRow([

      'DATE',
      'PARTICULARS',
      '',
      'VCH. TYPE',
      'DEBIT',
      'CREDIT',
      'BALANCE',
      'TYPE'

    ]);

    worksheet.mergeCells(
      headerRow.number, 2,
      headerRow.number, 3
    );

    headerRow.height = 26;

    headerRow.eachCell({ includeEmpty: true }, (cell: any) => {

      cell.font = {
        name: 'Arial',
        bold: true,
        size: 10,
        color: { argb: colors.headerText }
      };

      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: {
          argb: colors.headerBg
        }
      };

      cell.alignment = {
        horizontal: 'center',
        vertical: 'middle'
      };

      cell.border = {
        top: {
          style: 'thin',
          color: { argb: colors.border }
        },
        bottom: {
          style: 'thin',
          color: { argb: 'C8D2DF' }
        },
        left: {
          style: 'thin',
          color: { argb: colors.border }
        },
        right: {
          style: 'thin',
          color: { argb: colors.border }
        }
      };

    });

    // ==========================================
    // OPENING BALANCE
    // ==========================================

    const openingRow = worksheet.addRow([

      '',
      `» Opening Balance: ${accountName}`,
      '',
      'Opening',

      this.openingType === 'DR'
        ? toAmount(this.openingBalance)
        : '',

      this.openingType === 'CR'
        ? toAmount(this.openingBalance)
        : '',

      toAmount(this.openingBalance),
      this.openingType || ''

    ]);

    mergeParticulars(openingRow);

    styleRow(openingRow, {
      bg: colors.openingBg,
      bold: true,
      fontSize: 10,
      height: 26
    });

    // ==========================================
    // FILTER LEDGER DATA
    // ==========================================

    const sourceRows = Array.isArray(this.filteredLedgerData)
      ? this.filteredLedgerData
      : this.listOfReceiptData;

    const ledgerEntries = (
      Array.isArray(sourceRows) ? sourceRows : []
    ).filter((item: any) => {

      const sourceType = String(item.SourceType || '')
        .trim()
        .toUpperCase();

      const particulars = String(item.Particulars || '')
        .trim()
        .toUpperCase();

      const voucherType = String(item.VoucherType || '')
        .trim()
        .toUpperCase();

      return !(
        sourceType === 'OPENING' ||
        (
          particulars === 'OPENING BALANCE' &&
          voucherType === 'OPENING'
        )
      );

    });

    // ==========================================
    // LEDGER TRANSACTIONS
    // ==========================================

    ledgerEntries.forEach((item: any, index: number) => {

      let particulars =
        item.Particulars || item.Narration || '---';

      // Voucher number inside Particulars
      if (
        item.VoucherNo &&
        (
          item.Particulars === 'Payment / Receipt' ||
          item.Particulars === 'Payment' ||
          item.Particulars === 'Receipt'
        )
      ) {

        particulars += ` (${item.VoucherNo})`;

      }

      // ========================================
      // MAIN TRANSACTION ROW
      // ========================================

      const transactionRow = worksheet.addRow([

        this.formatExcelDate(item.ReceiptDate),
        particulars,
        '',
        item.VoucherType || item.SourceType || '',

        toAmount(item.Debit) > 0
          ? toAmount(item.Debit)
          : '',

        toAmount(item.Credit) > 0
          ? toAmount(item.Credit)
          : '',

        toAmount(item.Balance),
        String(item.BalanceType || '').toUpperCase()

      ]);

      mergeParticulars(transactionRow);

      styleRow(transactionRow, {
        bg: index % 2 === 0
          ? 'FFFFFF'
          : colors.alternateBg,
        bold: true,
        fontSize: 10,
        height: 23
      });

      // ========================================
      // DEBIT AND CREDIT COLORS
      // ========================================

      if (toAmount(item.Debit) > 0) {

        transactionRow.getCell(5).font = {
          name: 'Arial',
          size: 10,
          color: { argb: colors.debit },
          bold: true
        };

      }

      if (toAmount(item.Credit) > 0) {

        transactionRow.getCell(6).font = {
          name: 'Arial',
          size: 10,
          color: { argb: colors.credit },
          bold: true
        };

      }

      // ========================================
      // GST DETAIL ROWS
      // GST NAME LEFT, AMOUNT RIGHT
      // ========================================

      if (Array.isArray(item.GSTDetails)) {

        item.GSTDetails.forEach((gst: any) => {

          const gstName = gst.Narration || 'GST Detail';
          const gstAmount = toAmount(gst.RowTotal);

          const gstRow = worksheet.addRow([

            '',
            gstName,
            gstAmount,
            '',
            '',
            '',
            '',
            ''

          ]);

          styleRow(gstRow, {
            bg: colors.gstBg,
            fontColor: colors.text,
            fontSize: 9,
            height: 21
          });

          // GST NAME LEFT
          gstRow.getCell(2).alignment = {
            horizontal: 'left',
            vertical: 'middle',
            indent: 1,
            wrapText: true
          };

          // GST AMOUNT RIGHT
          gstRow.getCell(3).alignment = {
            horizontal: 'right',
            vertical: 'middle'
          };

          gstRow.getCell(3).numFmt =
            '#,##0.00;[Red]-#,##0.00';

          gstRow.getCell(3).font = {
            name: 'Arial',
            size: 9,
            color: { argb: colors.text }
          };

        });

      }

      // ========================================
      // JOURNAL DETAIL ROWS
      // ONLY SELECTED ACCOUNT
      // NAME LEFT + AMOUNT RIGHT
      // BOTH INSIDE PARTICULARS AREA (B + C)
      // ========================================

      if (Array.isArray(item.JournalDetails)) {

        const selectedJournalDetails = item.JournalDetails.filter(
          (jd: any) =>
            Number(jd.AccountId) === selectedAccountId
        );

        selectedJournalDetails.forEach((jd: any) => {

          const debit = toAmount(jd.Debit);
          const credit = toAmount(jd.Credit);

          const amount = debit > 0 ? debit : credit;

          const journalRow = worksheet.addRow([

            '',
            jd.AccountName || '',
            amount > 0 ? amount : '',
            '',
            '',
            '',
            '',
            ''

          ]);

          // IMPORTANT:
          // Do not merge B and C for journal rows.
          // B = Account Name
          // C = Amount
          // Both columns belong to Particulars area.

          styleRow(journalRow, {
            bg: colors.journalBg,
            fontColor: colors.text,
            fontSize: 9,
            bold: true,
            height: 23
          });

          // Account name LEFT
          journalRow.getCell(2).alignment = {
            horizontal: 'left',
            vertical: 'middle',
            indent: 1,
            wrapText: true
          };

          // Amount RIGHT inside Particulars area
          journalRow.getCell(3).alignment = {
            horizontal: 'right',
            vertical: 'middle'
          };

          journalRow.getCell(3).numFmt =
            '#,##0.00;[Red]-#,##0.00';

          journalRow.getCell(3).font = {
            name: 'Arial',
            size: 9,
            bold: true,
            color: { argb: colors.text }
          };

          // Keep all other columns empty.
          // No Journal Account, Debit or Credit values.

        });

      }

    });

    // ==========================================
    // TOTAL ROW
    // ==========================================

    const totalRow = worksheet.addRow([

      '',
      '',
      '',
      'TOTAL:',
      toAmount(this.totalDR),
      toAmount(this.totalCR),
      toAmount(this.closingBalance),
      this.closingType || ''

    ]);

    styleRow(totalRow, {
      bg: colors.totalBg,
      bold: true,
      fontSize: 11,
      height: 28,
      borderColor: 'AABBCD'
    });

    totalRow.getCell(4).alignment = {
      horizontal: 'right',
      vertical: 'middle'
    };

    totalRow.getCell(5).font = {
      name: 'Arial',
      size: 11,
      bold: true,
      color: { argb: colors.debit }
    };

    totalRow.getCell(6).font = {
      name: 'Arial',
      size: 11,
      bold: true,
      color: { argb: colors.credit }
    };

    // ==========================================
    // NUMBER FORMATTING
    // ==========================================

    worksheet.eachRow((row: ExcelJS.Row, rowNumber: number) => {

      if (rowNumber <= 6) {
        return;
      }

      // Debit, Credit and Balance columns only
      [5, 6, 7].forEach((columnNumber: number) => {

        const cell = row.getCell(columnNumber);

        cell.numFmt = '#,##0.00;[Red]-#,##0.00';

        cell.alignment = {
          horizontal: 'right',
          vertical: 'middle'
        };

      });

      // Date alignment
      row.getCell(1).alignment = {
        horizontal: 'center',
        vertical: 'middle'
      };

      // Type alignment
      row.getCell(8).alignment = {
        horizontal: 'center',
        vertical: 'middle'
      };

    });

    // ==========================================
    // PRINT SETTINGS
    // ==========================================

    worksheet.pageSetup.printArea =
      `A1:H${worksheet.rowCount}`;

    worksheet.pageSetup.printTitlesRow = '7:7';

    // ==========================================
    // FREEZE HEADER
    // ==========================================

    worksheet.views = [
      {
        state: 'frozen',
        ySplit: 7,
        showGridLines: false
      }
    ];

    // ==========================================
    // DOWNLOAD EXCEL
    // ==========================================

    const buffer = await workbook.xlsx.writeBuffer();

    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });

    const fileName =
      `Ledger_${accountName.replace(/[^a-z0-9]/gi, '_')}.xlsx`;

    FileSaver.saveAs(blob, fileName);

  } catch (error) {

    console.error('Excel Export Error:', error);

    alert('Excel export failed. Please try again.');

  }

}





async exportToPDF(): Promise<void> {

  if (!this.selectedAccount) {
    alert('Please select account first.');
    return;
  }

  // ==========================================
  // PDF PAGE SETTINGS
  // ==========================================

  const pageWidth = 297;
  const pageHeight = 170.83;

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [pageWidth, pageHeight]
  });

  const accountName = this.accountName || 'Account';

  const companyName = 'SOFT DATA';
  const companyAddress = 'Company Address';
  const gstNumber = 'GSTIN: __________';
  const mobile = 'Mobile: __________';

  // ==========================================
  // SELECTED ACCOUNT ID
  // ==========================================

  const selectedAccountId = Number(
    typeof this.selectedAccount === 'object'
      ? this.selectedAccount.AccountId ??
        this.selectedAccount.accountId ??
        this.selectedAccount.id
      : this.selectedAccount
  );

  // ==========================================
  // HELPER FUNCTIONS
  // ==========================================

  const toAmount = (value: any): number => {
    const amount = Number(value);
    return Number.isFinite(amount) ? amount : 0;
  };

  const formatAmount = (value: any): string => {
    return toAmount(value).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  // ==========================================
  // PREPARE PDF BODY
  // ==========================================

  const body: any[] = [];

  // Store amounts using actual PDF body row index
  const gstAmounts = new Map<number, string>();

  const journalAmounts = new Map<number, string>();

  // ==========================================
  // OPENING BALANCE
  // ==========================================

  body.push([
    '',
    `Opening Balance: ${accountName}`,
    'Opening',

    this.openingType === 'DR'
      ? formatAmount(this.openingBalance)
      : '',

    this.openingType === 'CR'
      ? formatAmount(this.openingBalance)
      : '',

    formatAmount(this.openingBalance),

    this.openingType || ''
  ]);

  // ==========================================
  // FILTER LEDGER DATA
  // ==========================================

  const sourceRows = Array.isArray(this.filteredLedgerData)
    ? this.filteredLedgerData
    : this.listOfReceiptData;

  const ledgerEntries = (
    Array.isArray(sourceRows) ? sourceRows : []
  ).filter((item: any) => {

    const sourceType = String(item.SourceType || '')
      .trim()
      .toUpperCase();

    const particulars = String(item.Particulars || '')
      .trim()
      .toUpperCase();

    const voucherType = String(item.VoucherType || '')
      .trim()
      .toUpperCase();

    return !(
      sourceType === 'OPENING' ||
      (
        particulars === 'OPENING BALANCE' &&
        voucherType === 'OPENING'
      )
    );

  });

  // ==========================================
  // TRANSACTION ROWS
  // ==========================================

  ledgerEntries.forEach((item: any) => {

    let particulars = item.Particulars || item.Narration || '---';

    if (
      item.Particulars === 'Payment / Receipt' &&
      item.VoucherNo
    ) {
      particulars += ` (${item.VoucherNo})`;
    }

    // ==========================================
    // MAIN VOUCHER ROW
    // ==========================================

    body.push([

      this.formatExcelDate(item.ReceiptDate),

      particulars,

      item.VoucherType || item.SourceType || '-',

      toAmount(item.Debit) > 0
        ? formatAmount(item.Debit)
        : '',

      toAmount(item.Credit) > 0
        ? formatAmount(item.Credit)
        : '',

      formatAmount(item.Balance),

      String(item.BalanceType || '').toUpperCase()

    ]);

    // ==========================================
    // GST DETAIL ROWS
    // NAME LEFT + AMOUNT RIGHT
    // INSIDE PARTICULARS COLUMN
    // ==========================================

    if (Array.isArray(item.GSTDetails)) {

      item.GSTDetails.forEach((gst: any) => {

        const gstName = gst.Narration || 'GST Detail';

        const gstAmount = formatAmount(gst.RowTotal);

        const gstRowIndex = body.length;

        body.push([

          '',

          gstName,

          '',

          '',

          '',

          '',

          ''

        ]);

        gstAmounts.set(
          gstRowIndex,
          gstAmount
        );

      });

    }

    // ==========================================
    // JOURNAL DETAIL ROWS
    // ONLY SELECTED ACCOUNT
    // ==========================================

    if (
      Array.isArray(item.JournalDetails) &&
      item.JournalDetails.length
    ) {

      const filteredJournalDetails = item.JournalDetails.filter(
        (jd: any) =>
          Number(jd.AccountId) === selectedAccountId
      );

      filteredJournalDetails.forEach((jd: any) => {

        // Get selected account debit/credit amount
        const amount = toAmount(jd.Debit) > 0
          ? jd.Debit
          : jd.Credit;

        const journalRowIndex = body.length;

        // Only account name in Particulars column
        body.push([

          '',

          jd.AccountName || '',

          '',

          '',

          '',

          '',

          ''

        ]);

        // Save amount for drawing on right side
        // of the SAME Particulars column

        journalAmounts.set(
          journalRowIndex,
          formatAmount(amount)
        );

      });

    }

  });

  // ==========================================
  // TOTAL ROW
  // ==========================================

  body.push([

    '',

    'TOTAL',

    '',

    formatAmount(this.totalDR),

    formatAmount(this.totalCR),

    formatAmount(this.closingBalance),

    this.closingType || ''

  ]);

  // ==========================================
  // PDF TABLE
  // ==========================================

  autoTable(doc, {

    startY: 28,

    head: [[
      'DATE',
      'PARTICULARS',
      'VCH. TYPE',
      'DEBIT',
      'CREDIT',
      'BALANCE',
      'TYPE'
    ]],

    body: body,

    theme: 'grid',

    margin: {
      top: 28,
      bottom: 8,
      left: 7,
      right: 7
    },

    styles: {
      font: 'helvetica',
      fontSize: 7,
      cellPadding: 1.5,
      overflow: 'linebreak',
      textColor: [35, 45, 60],
      lineColor: [190, 198, 210],
      lineWidth: 0.15,
      valign: 'middle'
    },

    headStyles: {
      fillColor: [38, 54, 74],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center'
    },

    columnStyles: {

      0: {
        cellWidth: 22
      },

      1: {
        cellWidth: 115
      },

      2: {
        cellWidth: 35
      },

      3: {
        cellWidth: 32,
        halign: 'right'
      },

      4: {
        cellWidth: 32,
        halign: 'right'
      },

      5: {
        cellWidth: 32,
        halign: 'right'
      },

      6: {
        cellWidth: 15,
        halign: 'center'
      }

    },

    // ==========================================
    // ROW STYLING
    // ==========================================

    didParseCell: (data: any) => {

      if (data.section !== 'body') {
        return;
      }

      const rowIndex = data.row.index;

      const isOpeningRow = rowIndex === 0;

      const isTotalRow = rowIndex === body.length - 1;

      const isGSTRow = gstAmounts.has(rowIndex);

      const isJournalRow = journalAmounts.has(rowIndex);

      // ==========================================
      // DEFAULT BORDER
      // ==========================================

      data.cell.styles.lineColor = [210, 218, 228];
      data.cell.styles.lineWidth = 0.15;

      // ==========================================
      // OPENING BALANCE
      // ==========================================

      if (isOpeningRow) {

        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fontSize = 7.5;
        data.cell.styles.fillColor = [232, 238, 246];
        data.cell.styles.textColor = [30, 45, 65];
        data.cell.styles.minCellHeight = 8;

        data.cell.styles.lineColor = [145, 160, 180];
        data.cell.styles.lineWidth = 0.25;

      }

      // ==========================================
      // TOTAL ROW
      // ==========================================

      else if (isTotalRow) {

        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fontSize = 8;
        data.cell.styles.fillColor = [225, 234, 244];
        data.cell.styles.textColor = [25, 45, 70];
        data.cell.styles.minCellHeight = 9;

        data.cell.styles.lineColor = [110, 130, 155];
        data.cell.styles.lineWidth = 0.35;

      }

      // ==========================================
      // GST DETAIL ROW
      // ==========================================

      else if (isGSTRow) {

        data.cell.styles.fontSize = 6.8;
        data.cell.styles.textColor = [75, 90, 110];
        data.cell.styles.fillColor = [248, 250, 253];

        data.cell.styles.minCellHeight = 6;

        data.cell.styles.lineColor = [205, 215, 228];
        data.cell.styles.lineWidth = 0.15;

        if (data.column.index === 1) {

          data.cell.styles.fontStyle = 'normal';

          data.cell.styles.cellPadding = {
            top: 1.5,
            right: 25,
            bottom: 1.5,
            left: 7
          };

          data.cell.styles.halign = 'left';

        }

      }

      // ==========================================
      // JOURNAL DETAIL ROW
      // ACCOUNT NAME LEFT
      // AMOUNT RIGHT IN SAME COLUMN
      // ==========================================

      else if (isJournalRow) {

        data.cell.styles.fontSize = 6.8;
        data.cell.styles.textColor = [80, 95, 115];
        data.cell.styles.fillColor = [250, 251, 253];

        data.cell.styles.minCellHeight = 6;

        data.cell.styles.lineColor = [210, 218, 228];
        data.cell.styles.lineWidth = 0.15;

        if (data.column.index === 1) {

          data.cell.styles.fontStyle = 'normal';

          // Space for amount on right side
          // of Particulars column

          data.cell.styles.cellPadding = {
            top: 1.5,
            right: 25,
            bottom: 1.5,
            left: 7
          };

          data.cell.styles.halign = 'left';

        }

      }

      // ==========================================
      // MAIN TRANSACTION ROWS
      // ==========================================

      else {

        if (rowIndex % 2 === 0) {
          data.cell.styles.fillColor = [248, 250, 252];
        }

        data.cell.styles.minCellHeight = 7;

      }

    },

    // ==========================================
    // DRAW GST + JOURNAL AMOUNT
    // AT RIGHT EDGE OF PARTICULARS COLUMN
    // ==========================================

    didDrawCell: (data: any) => {

      if (data.section !== 'body') {
        return;
      }

      // Only PARTICULARS column
      if (data.column.index !== 1) {
        return;
      }

      const rowIndex = data.row.index;

      const gstAmount = gstAmounts.get(rowIndex);

      const journalAmount = journalAmounts.get(rowIndex);

      const amount = journalAmount || gstAmount;

      if (!amount) {
        return;
      }

      const cell = data.cell;

      // Journal amount bold, GST normal
      doc.setFont(
        'helvetica',
        journalAmount ? 'bold' : 'normal'
      );

      doc.setFontSize(6.8);

      doc.setTextColor(
        journalAmount ? 80 : 75,
        journalAmount ? 95 : 90,
        journalAmount ? 115 : 110
      );

      doc.text(

        amount,

        cell.x + cell.width - 2,

        cell.y + (cell.height / 2),

        {
          align: 'right',
          baseline: 'middle'
        }

      );

    },

    showHead: 'everyPage',

    pageBreak: 'auto',

    rowPageBreak: 'avoid',

    // ==========================================
    // HEADER AND FOOTER
    // ==========================================

    didDrawPage: (data: any) => {

      // Company Header

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(30, 45, 65);

      doc.text(
        companyName,
        pageWidth / 2,
        7,
        { align: 'center' }
      );

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(80, 80, 80);

      doc.text(
        companyAddress,
        pageWidth / 2,
        11,
        { align: 'center' }
      );

      doc.text(
        `${gstNumber}     ${mobile}`,
        pageWidth / 2,
        14,
        { align: 'center' }
      );

      doc.setDrawColor(100, 110, 125);

      doc.line(
        7,
        16,
        pageWidth - 7,
        16
      );

      // Report Title

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(30, 45, 65);

      doc.text(
        'LEDGER STATEMENT',
        pageWidth / 2,
        21,
        { align: 'center' }
      );

      // Account and Period

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);

      doc.text(
        `Account: ${accountName}`,
        7,
        26
      );

      doc.text(
        `Period: ${this.fromDate || '-'} To ${this.toDate || '-'}`,
        pageWidth - 7,
        26,
        { align: 'right' }
      );

      // Footer

      const currentPage =
        (doc as any).internal.getCurrentPageInfo().pageNumber;

      doc.setDrawColor(190, 198, 210);

      doc.line(
        7,
        pageHeight - 5,
        pageWidth - 7,
        pageHeight - 5
      );

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6);
      doc.setTextColor(100, 100, 100);

      doc.text(
        'Computer Generated Ledger Statement',
        7,
        pageHeight - 2
      );

      doc.text(
        `Page ${currentPage}`,
        pageWidth - 7,
        pageHeight - 2,
        { align: 'right' }
      );

    }

  });

  // ==========================================
  // SAVE PDF
  // ==========================================

  const fileName =
    `Ledger_${accountName.replace(/[^a-z0-9]/gi, '_')}.pdf`;

  doc.save(fileName);

}








async printLedger(): Promise<void> {

  if (!this.selectedAccount) {
    alert('Please select account first.');
    return;
  }

  // ==========================================
  // COMPANY DETAILS
  // ==========================================

  const accountName = this.accountName || 'Account';

  const companyName = 'SOFT DATA';
  const companyAddress = 'Company Address';
  const gstNumber = 'GSTIN: __________';
  const mobile = 'Mobile: __________';

  // ==========================================
  // SELECTED ACCOUNT ID
  // ==========================================

  const selectedAccountId = Number(
    typeof this.selectedAccount === 'object'
      ? this.selectedAccount.AccountId ??
        this.selectedAccount.accountId ??
        this.selectedAccount.id
      : this.selectedAccount
  );

  // ==========================================
  // HELPER FUNCTIONS
  // ==========================================

  const toAmount = (value: any): number => {
    const amount = Number(value);
    return Number.isFinite(amount) ? amount : 0;
  };

  const escapeHtml = (value: any): string => {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  const formatAmount = (value: any): string => {
    return toAmount(value).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  let rows = '';

  // ==========================================
  // OPENING BALANCE
  // ==========================================

  rows += `
    <tr class="opening-row">

      <td></td>

      <td>
        <span class="opening-icon">&raquo;</span>
        <strong>Opening Balance: ${escapeHtml(accountName)}</strong>
      </td>

      <td>Opening</td>

      <td class="number debit">
        ${this.openingType === 'DR'
          ? formatAmount(this.openingBalance) : ''}
      </td>

      <td class="number credit">
        ${this.openingType === 'CR'
          ? formatAmount(this.openingBalance) : ''}
      </td>

      <td class="number balance">
        ${formatAmount(this.openingBalance)}
      </td>

      <td class="text-center">
        <span class="type-pill ${
          this.openingType === 'DR' ? 'pill-dr' : 'pill-cr'
        }">
          ${escapeHtml(this.openingType || '')}
        </span>
      </td>

    </tr>
  `;

  // ==========================================
  // FILTER LEDGER DATA
  // ==========================================

  const sourceRows = Array.isArray(this.filteredLedgerData)
    ? this.filteredLedgerData
    : this.listOfReceiptData;

  const ledgerEntries = (
    Array.isArray(sourceRows) ? sourceRows : []
  ).filter((item: any) => {

    const sourceType = String(item.SourceType || '')
      .trim().toUpperCase();

    const particulars = String(item.Particulars || '')
      .trim().toUpperCase();

    const voucherType = String(item.VoucherType || '')
      .trim().toUpperCase();

    return !(
      sourceType === 'OPENING' ||
      (
        particulars === 'OPENING BALANCE' &&
        voucherType === 'OPENING'
      )
    );
  });

  // ==========================================
  // TRANSACTION ROWS
  // ==========================================

  ledgerEntries.forEach((item: any) => {

    let particulars = item.Particulars || item.Narration || '---';

    if (
      item.Particulars === 'Payment / Receipt' &&
      item.VoucherNo
    ) {
      particulars += ` (${item.VoucherNo})`;
    }

    // ========================================
    // MAIN TRANSACTION ROW
    // ========================================

    rows += `
      <tr class="ledger-row">

        <td class="date-cell">
          ${escapeHtml(this.formatExcelDate(item.ReceiptDate))}
        </td>

        <td>
          <div class="particular-title">
            ${escapeHtml(particulars)}
          </div>
        </td>

        <td class="vch-type-cell">
          ${escapeHtml(item.VoucherType || item.SourceType || '-')}
        </td>

        <td class="number debit">
          ${toAmount(item.Debit) > 0
            ? formatAmount(item.Debit) : ''}
        </td>

        <td class="number credit">
          ${toAmount(item.Credit) > 0
            ? formatAmount(item.Credit) : ''}
        </td>

        <td class="number balance">
          ${formatAmount(item.Balance)}
        </td>

        <td class="text-center">
          <span class="type-pill ${
            String(item.BalanceType || '').toUpperCase() === 'DR'
              ? 'pill-dr' : 'pill-cr'
          }">
            ${escapeHtml(String(item.BalanceType || '').toUpperCase())}
          </span>
        </td>

      </tr>
    `;

    // ========================================
    // GST DETAILS
    // ========================================

    if (Array.isArray(item.GSTDetails) && item.GSTDetails.length) {

      item.GSTDetails.forEach((gst: any) => {

        rows += `
          <tr class="sub-detail-row gst-detail-row">

            <td></td>

            <td class="gst-particular-cell">

              <div class="gst-particular-content">

                <div class="gst-left">
                  <span class="gst-bullet">&bull;</span>

                  <span class="gst-name">
                    ${escapeHtml(gst.Narration || 'GST Detail')}
                  </span>
                </div>

                <strong class="gst-amount">
                  ${formatAmount(gst.RowTotal)}
                </strong>

              </div>

            </td>

            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>

          </tr>
        `;
      });
    }

    // ========================================
    // JOURNAL DETAILS
    // ONLY SELECTED ACCOUNT
    // ========================================

    if (
      Array.isArray(item.JournalDetails) &&
      item.JournalDetails.length
    ) {

      const selectedJournalDetails = item.JournalDetails.filter(
        (jd: any) =>
          Number(jd.AccountId) === selectedAccountId
      );

      selectedJournalDetails.forEach((jd: any) => {

        const amount = toAmount(jd.Debit) > 0
          ? jd.Debit
          : jd.Credit;

        rows += `
          <tr class="sub-detail-row journal-detail-row">

            <td></td>

            <td class="journal-particular-cell">

              <div class="journal-account-content">

                <strong class="journal-account-name">
                  ${escapeHtml(jd.AccountName || '')}
                </strong>

                <strong class="journal-account-amount">
                  ${formatAmount(amount)}
                </strong>

              </div>

            </td>

            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>

          </tr>
        `;
      });
    }

  });

  // ==========================================
  // TOTAL ROW
  // ==========================================

  rows += `
    <tr class="total-row">

      <td colspan="3" class="total-label">
        TOTAL:
      </td>

      <td class="number debit">
        ${formatAmount(this.totalDR)}
      </td>

      <td class="number credit">
        ${formatAmount(this.totalCR)}
      </td>

      <td class="number balance">
        ${formatAmount(this.closingBalance)}
      </td>

      <td class="text-center">
        <span class="type-pill ${
          this.closingType === 'DR' ? 'pill-dr' : 'pill-cr'
        }">
          ${escapeHtml(this.closingType || '')}
        </span>
      </td>

    </tr>
  `;

  // ==========================================
  // OPEN PRINT WINDOW
  // ==========================================

  const printWindow = window.open(
    '',
    '_blank',
    'width=1200,height=800'
  );

  if (!printWindow) {
    alert('Please allow pop-ups for printing.');
    return;
  }

  // ==========================================
  // PRINT HTML
  // ==========================================

  printWindow.document.open();

  printWindow.document.write(`

    <!DOCTYPE html>
    <html lang="en">

    <head>

      <title>Ledger Statement</title>

      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">

      <style>

        /* =====================================
           A4 LANDSCAPE PAGE
        ===================================== */

        @page {
          size: A4 landscape;
          margin: 6mm;
        }

        * {
          box-sizing: border-box;
        }

        html,
        body {
          width: 100%;
          margin: 0;
          padding: 0;
          font-family: Arial, Helvetica, sans-serif;
          font-size: 9px;
          color: #263449;
        }

        body {
          overflow: visible;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }

        /* =====================================
           HEADER
        ===================================== */

        .header {
          width: 100%;
          text-align: center;
          margin-bottom: 4px;
        }

        .company-name {
          font-size: 18px;
          font-weight: 700;
          color: #1e2d41;
        }

        .company-address {
          font-size: 9px;
          margin-top: 2px;
        }

        .company-info {
          font-size: 8px;
          margin-top: 2px;
        }

        .line {
          border-top: 1px solid #647080;
          margin: 5px 0;
        }

        .report-title {
          font-size: 13px;
          font-weight: bold;
          text-align: center;
          margin: 5px 0;
          color: #1e2d41;
        }

        .account-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          width: 100%;
          font-size: 9px;
          margin-bottom: 6px;
        }

        /* =====================================
           TABLE - FULL AVAILABLE WIDTH
        ===================================== */

        table {
          width: 100%;
          max-width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
          page-break-inside: auto;
        }

        col.date-column {
          width: 9%;
        }

        col.particulars-column {
          width: 36%;
        }

        col.voucher-column {
          width: 12%;
        }

        col.debit-column {
          width: 11%;
        }

        col.credit-column {
          width: 11%;
        }

        col.balance-column {
          width: 13%;
        }

        col.type-column {
          width: 8%;
        }

        thead {
          display: table-header-group;
        }

        tfoot {
          display: table-footer-group;
        }

        th {
          background: #26364a !important;
          color: #ffffff !important;
          font-weight: 700;
          text-align: center;
          padding: 5px 3px;
          border: 1px solid #bec6d2;
          font-size: 8px;
        }

        td {
          border: 1px solid #d5dbe3;
          padding: 4px 3px;
          vertical-align: middle;
          font-size: 8px;
          overflow-wrap: anywhere;
          word-break: normal;
        }

        .number {
          text-align: right;
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
          font-size: 8px;
        }

        .text-center {
          text-align: center;
        }

        /* =====================================
           OPENING BALANCE
        ===================================== */

        .opening-row {
          font-weight: 600;
          background: #f0f3f7 !important;
        }

        .opening-icon {
          color: #64748b;
          margin-right: 4px;
        }

        /* =====================================
           TRANSACTIONS
        ===================================== */

        .ledger-row td {
          padding-top: 5px;
          padding-bottom: 5px;
        }

        .particular-title {
          font-weight: 600;
          color: #263449;
          white-space: normal;
          overflow-wrap: anywhere;
        }

        .date-cell {
          white-space: nowrap;
        }

        .vch-type-cell {
          font-weight: 500;
          overflow-wrap: anywhere;
        }

        .debit {
          color: #dc2626;
        }

        .credit {
          color: #15803d;
        }

        .balance {
          font-weight: 600;
        }

        /* =====================================
           BALANCE TYPE
        ===================================== */

        .type-pill {
          display: inline-block;
          font-size: 8px;
          font-weight: 700;
          padding: 2px 4px;
          border-radius: 3px;
          white-space: nowrap;
        }

        .pill-dr {
          background: #fff1e8;
          color: #c05621;
        }

        .pill-cr {
          background: #e7f7ed;
          color: #16834a;
        }

        /* =====================================
           GST DETAILS
        ===================================== */

        .gst-detail-row td {
          padding-top: 3px !important;
          padding-bottom: 3px !important;
          border-top: none;
          border-bottom: none;
          background: #ffffff;
        }

        .gst-particular-cell {
          padding-left: 18px !important;
        }

        .gst-particular-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          min-width: 0;
          gap: 8px;
        }

        .gst-left {
          display: flex;
          align-items: center;
          gap: 4px;
          min-width: 0;
          flex: 1;
        }

        .gst-bullet {
          color: #64748b;
          font-size: 10px;
          flex-shrink: 0;
        }

        .gst-name {
          color: #64748b;
          font-size: 8px;
          font-weight: 500;
          overflow-wrap: anywhere;
        }

        .gst-amount {
          color: #334155;
          font-size: 8px;
          font-weight: 600;
          text-align: right;
          white-space: nowrap;
          flex-shrink: 0;
        }

        /* =====================================
           JOURNAL DETAILS
        ===================================== */

        .journal-detail-row td {
          padding-top: 3px !important;
          padding-bottom: 3px !important;
          border-top: none;
          border-bottom: none;
          background: #ffffff;
        }

        .journal-particular-cell {
          padding-left: 18px !important;
        }

        .journal-account-content {
          display: flex;
          flex-direction: row;
          justify-content: space-between;
          align-items: center;
          width: 100%;
          min-width: 0;
          gap: 8px;
        }

        .journal-account-name {
          text-align: left;
          font-size: 8px;
          font-weight: 600;
          color: #475569;
          min-width: 0;
          overflow-wrap: anywhere;
        }

        .journal-account-amount {
          display: inline-block;
          margin-left: auto;
          text-align: right;
          white-space: nowrap;
          font-size: 8px;
          font-weight: 600;
          color: #334155;
          flex-shrink: 0;
        }

        /* =====================================
           TOTAL
        ===================================== */

        .total-row {
          font-weight: 700;
          background: #e9edf2 !important;
        }

        .total-row td {
          padding-top: 6px;
          padding-bottom: 6px;
          border-top: 1.5px solid #647080;
        }

        .total-label {
          text-align: right;
        }

        /* =====================================
           FOOTER
        ===================================== */

        .footer {
          width: 100%;
          margin-top: 6px;
          border-top: 1px solid #bec6d2;
          padding-top: 4px;
          font-size: 7px;
          text-align: center;
        }

        /* =====================================
           PRINT SETTINGS
        ===================================== */

        @media print {

          html,
          body {
            width: 100% !important;
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: visible !important;
          }

          table {
            width: 100% !important;
            max-width: 100% !important;
          }

          thead {
            display: table-header-group;
          }

          tfoot {
            display: table-footer-group;
          }

          tr {
            page-break-inside: avoid;
            break-inside: avoid;
          }

          .header,
          .report-title,
          .account-info {
            page-break-inside: avoid;
            break-inside: avoid;
          }

          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

        }

      </style>

    </head>

    <body>

      <!-- =================================
           COMPANY HEADER
      ================================== -->

      <div class="header">

        <div class="company-name">
          ${escapeHtml(companyName)}
        </div>

        <div class="company-address">
          ${escapeHtml(companyAddress)}
        </div>

        <div class="company-info">
          ${escapeHtml(gstNumber)}
          &nbsp;&nbsp;&nbsp;
          ${escapeHtml(mobile)}
        </div>

      </div>

      <div class="line"></div>

      <!-- =================================
           REPORT TITLE
      ================================== -->

      <div class="report-title">
        LEDGER STATEMENT
      </div>

      <!-- =================================
           ACCOUNT INFORMATION
      ================================== -->

      <div class="account-info">

        <span>
          <b>Account:</b>
          ${escapeHtml(accountName)}
        </span>

        <span>
          <b>Period:</b>
          ${escapeHtml(this.fromDate || '-')}
          To
          ${escapeHtml(this.toDate || '-')}
        </span>

      </div>

      <!-- =================================
           LEDGER TABLE
      ================================== -->

      <table>

        <colgroup>
          <col class="date-column">
          <col class="particulars-column">
          <col class="voucher-column">
          <col class="debit-column">
          <col class="credit-column">
          <col class="balance-column">
          <col class="type-column">
        </colgroup>

        <thead>

          <tr>
            <th>DATE</th>
            <th>PARTICULARS</th>
            <th>VCH. TYPE</th>
            <th>DEBIT</th>
            <th>CREDIT</th>
            <th>BALANCE</th>
            <th>TYPE</th>
          </tr>

        </thead>

        <tbody>
          ${rows}
        </tbody>

      </table>

      <!-- =================================
           FOOTER
      ================================== -->

      <div class="footer">
        Computer Generated Ledger Statement
      </div>

      <!-- =================================
           PRINT SCRIPT
      ================================== -->

      <script>

        window.onload = function() {

          window.focus();

          setTimeout(function() {
            window.print();
          }, 500);

          window.onafterprint = function() {
            window.close();
          };

        };

      <\/script>

    </body>

    </html>

  `);

  printWindow.document.close();

}




}



