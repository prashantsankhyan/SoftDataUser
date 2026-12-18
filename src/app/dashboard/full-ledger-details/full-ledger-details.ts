
import { CommonModule } from '@angular/common';
import {  Component,ChangeDetectorRef } from '@angular/core';
import { MaterialModule } from '../../material.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxPrintModule } from 'ngx-print';

import { AllApiService } from '../../_core/_service/all-api.service';
import { MatDialog } from '@angular/material/dialog';
import { ApiUrl } from '../../_core/apiUrl';

import { AddEditAccount } from '../account-master/add-edit-account/add-edit-account';
import { AddEditSale } from '../sale-master/add-edit-sale/add-edit-sale';
import { AddEditPaymentReceipt } from '../payment-receipt/add-edit-payment-receipt/add-edit-payment-receipt';

import * as ExcelJS from 'exceljs';
import * as FileSaver from 'file-saver';


@Component({
  selector: 'app-full-ledger-details',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    FormsModule,
    NgxPrintModule
  ],
  templateUrl: './full-ledger-details.html',
  styleUrl: './full-ledger-details.scss',
})
export class FullLedgerDetails {

  showSpinner = false;

  companyId: any;
  permission: any;
  searchText = '';

  listOfData: any[] = [];
  originalList: any[] = [];
  selectedAccount: any = null;
  listOfReceiptData: any[] = [];

  openingBalance = 0;
  _id: any = 0;
  openingType = '';
  accountName = '';

  closingBalance = 0;
  closingType = '';

  totalCR = 0;
  totalDR = 0;
  grandTotal = 0;

  accountSearchText: any = '';
  ledgerSearchText = '';

  fromDate = '';
  toDate = '';

constructor(
  private api: AllApiService,
  private dialog: MatDialog,
  private cdr: ChangeDetectorRef
) {}

  // =====================================================
  // INITIALIZATION
  // =====================================================

 ngOnInit(): void {
  this.getLoggedUser();
  this.getPermissions();
  this.getAllData();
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

    this.api.getAllDataId(ApiUrl.listOfAccount, this.companyId).subscribe({
      next: (res: any) => {
        try {
          const accounts = Array.isArray(res?.data)
            ? res.data
            : Array.isArray(res)
              ? res
              : [];

          this.originalList = accounts
            .filter(
              (x: any) =>
                Number(x.companyId) === 0 ||
                Number(x.companyId) === Number(this.companyId)
            )
            .sort((a: any, b: any) =>
              String(a.accountName || '').localeCompare(
                String(b.accountName || '')
              )
            );

          this.listOfData = [...this.originalList];
        } catch (error) {
          console.error('Account List Processing Error:', error);
          this.listOfData = [];
          this.originalList = [];
        } finally {
          this.showSpinner = false;
          this.cdr.markForCheck();
        }
      },
      error: (err: any) => {
        console.error('Account API Error:', err);
        this.listOfData = [];
        this.originalList = [];
        this.showSpinner = false;
        this.cdr.markForCheck();
      }
    });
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

    // When user starts typing again, clear previous selection.
    if (!isObject && this.selectedAccount) {

      this.selectedAccount = null;
      this.clearLedgerData();
    }

    if (!text) {

      this.listOfData = [...this.originalList];

      if (!isObject) {
        this.selectedAccount = null;
        this.clearLedgerData();
      }

      return;
    }

    this.listOfData = this.originalList.filter((item: any) =>
      item.accountName?.toLowerCase().includes(text)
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
    this.accountSearchText = account.accountName || '';

    const accountId = this.getAccountId(account);

    if (accountId > 0) {
      this.getPaymentReceiptDataByAccountId(accountId);
    }
  }

  // =====================================================
  // CLEAR LEDGER DATA
  // =====================================================

  clearLedgerData(): void {

    this.listOfReceiptData = [];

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

  trackByLedger(index: number, item: any): any {
    return item?.RefId || item?._id || index;
  }

  trackByGST(index: number, item: any): any {
    return item?.TaxableValueId || item?._id || index;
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

    // Do not call API on every key press.
    // Search will be applied on Enter / Apply button.

    if (!this.ledgerSearchText?.trim()) {

      if (this.selectedAccount) {
        this.applyLedgerFilter();
      }

    }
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

    this.api
      .getWithParams(`${ApiUrl.fullLadgerDetaisls}/${id}`, params)
      .subscribe({
        next: (res: any) => {
          try {
            let ledger = res?.data;

            if (typeof ledger === 'string') {
              ledger = JSON.parse(ledger);
            }

            if (!res?.success || !ledger || typeof ledger !== 'object') {
              this.clearLedgerData();
              return;
            }

            // Account Information
            this._id = Number(ledger?._id ?? id);
            this.accountName =
              ledger?.accountName || this.selectedAccount?.accountName || '';

            // Opening Balance
            this.openingBalance = Number(ledger?.opBalance ?? 0);
            this.openingType = String(
              ledger?.openingBalanceType || ''
            ).toUpperCase();

            // Closing Balance
            this.closingBalance = Number(ledger?.clsBalance ?? 0);
            this.closingType = String(
              ledger?.closingBalanceType || ''
            ).toUpperCase();

            // Ledger Details
            this.listOfReceiptData = Array.isArray(ledger?.Details)
              ? ledger.Details
              : [];

            this.calculateTotals(this.listOfReceiptData);
          } catch (error) {
            console.error('Ledger Response Error:', error);
            this.clearLedgerData();
          } finally {
            this.showSpinner = false;
            this.cdr.markForCheck();
          }
        },
        error: (err: any) => {
          console.error('Ledger API Error:', err);
          this.clearLedgerData();
          this.showSpinner = false;
          this.cdr.markForCheck();
        }
      });
  }


  // =====================================================
  // CALCULATE TOTALS
  // =====================================================

  calculateTotals(data: any[]): void {

    this.totalCR = 0;
    this.totalDR = 0;

    // Opening balance is already available separately.
    // Add it only once.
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

      // Opening row is already included above.
      if (sourceType === 'OPENING') {
        return;
      }

      // Only top-level voucher Debit/Credit values are counted.
      // GSTDetails and JournalDetails are nested and are not added again.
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

    this.listOfData = [...this.originalList];

    this.selectedAccount = null;

    this.clearLedgerData();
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
      data.AccountId || this.getAccountId(this.selectedAccount)
    );

    // -----------------------------------------
    // SALE VOUCHER
    // -----------------------------------------

    if (sourceType === 'SALE') {

      const dialogData = {
        ...data,
        saleInvoiceId: data.RefId,
        id: data.RefId
      };

      const dialogRef = this.dialog.open(AddEditSale, {

        width: '95vw',
        maxWidth: '1500px',
        maxHeight: '100vh',

        data: dialogData

      });

      dialogRef.afterClosed().subscribe(result => {

        if (result && accountId) {
          this.getPaymentReceiptDataByAccountId(accountId);
        }

      });

      return;
    }

    // -----------------------------------------
    // PAYMENT / RECEIPT VOUCHER
    // -----------------------------------------

    if (
      sourceType === 'PAYMENTRECEIPT' ||
      sourceType === 'PAYMENT' ||
      sourceType === 'RECEIPT'
    ) {

      const dialogRef = this.dialog.open(AddEditPaymentReceipt, {

        width: '90vw',
        maxWidth: '1200px',
        maxHeight: '100vh',

        data: data

      });

      dialogRef.afterClosed().subscribe(result => {

        if (result && accountId) {
          this.getPaymentReceiptDataByAccountId(accountId);
        }

      });

      return;
    }

    // -----------------------------------------
    // OTHER VOUCHERS
    // -----------------------------------------

    alert(
      `${data.VoucherType || sourceType || 'This'} edit form is not connected yet.`
    );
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

    const workbook = new ExcelJS.Workbook();

    const worksheet = workbook.addWorksheet('Ledger');

    worksheet.views = [
      { showGridLines: false }
    ];

    worksheet.pageSetup = {

      paperSize: 9,
      orientation: 'landscape',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      horizontalCentered: true,
      verticalCentered: false

    };

    // 8 columns
    worksheet.columns = [

      { header: 'Date', key: 'Date', width: 14 },
      { header: 'Particulars', key: 'Particulars', width: 38 },
      { header: 'Vch.Type', key: 'VchType', width: 16 },
      { header: 'Vch.No.', key: 'VchNo', width: 20 },
      { header: 'Debit', key: 'Debit', width: 16 },
      { header: 'Credit', key: 'Credit', width: 16 },
      { header: 'Balance', key: 'Balance', width: 16 },
      { header: 'Type', key: 'Type', width: 10 }

    ];

    // TITLE
    worksheet.mergeCells('A1:H1');

    worksheet.getCell('A1').value = 'LEDGER REPORT';

    worksheet.getCell('A1').font = {
      bold: true,
      size: 16
    };

    worksheet.getCell('A1').alignment = {
      horizontal: 'center',
      vertical: 'middle'
    };

    worksheet.getRow(1).height = 28;

    // ACCOUNT NAME
    worksheet.mergeCells('A2:H2');

    worksheet.getCell('A2').value =
      `Account: ${this.accountName}`;

    worksheet.getCell('A2').font = {
      bold: true,
      size: 12
    };

    // DATE RANGE
    worksheet.mergeCells('A3:H3');

    worksheet.getCell('A3').value =
      `From: ${this.fromDate || '-'}    To: ${this.toDate || '-'}`;

    // EMPTY ROW
    worksheet.addRow([]);

    // HEADER
    const headerRow = worksheet.addRow([

      'Date',
      'Particulars',
      'Vch.Type',
      'Vch.No.',
      'Debit',
      'Credit',
      'Balance',
      'Type'

    ]);

    headerRow.eachCell((cell: any) => {

      cell.font = {
        bold: true,
        color: { argb: '26364A' }
      };

      cell.alignment = {
        horizontal: 'center',
        vertical: 'middle'
      };

      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'D9E1F2' }
      };

      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };

    });

    // OPENING BALANCE
    const openingRow = worksheet.addRow([

      '-',
      `Opening Balance - ${this.accountName}`,
      'Opening',
      '-',

      this.openingType === 'DR'
        ? this.openingBalance
        : '',

      this.openingType === 'CR'
        ? this.openingBalance
        : '',

      this.openingBalance,
      this.openingType

    ]);

    openingRow.font = { bold: true };

    this.applyBorder(openingRow);

    // LEDGER VOUCHERS
    this.listOfReceiptData.forEach((item: any) => {

      const row = worksheet.addRow([

        this.formatExcelDate(item.ReceiptDate),

        item.Particulars || item.Narration || '---',

        item.VoucherType || '',

        item.VoucherNo || '',

        Number(item.Debit) > 0
          ? Number(item.Debit)
          : '',

        Number(item.Credit) > 0
          ? Number(item.Credit)
          : '',

        Number(item.Balance) || 0,

        item.BalanceType || ''

      ]);

      this.applyBorder(row);

      // GST DETAILS
      if (Array.isArray(item.GSTDetails)) {

        item.GSTDetails.forEach((gst: any) => {

          const gstRow = worksheet.addRow([

            '',
            `    ${gst.Narration || 'GST Detail'}`,
            '',
            '',
            '',
            '',
            Number(gst.RowTotal) || 0,
            ''

          ]);

          this.applyBorder(gstRow);

          gstRow.font = {
            italic: true,
            color: { argb: '52677F' }
          };

        });

      }

      // JOURNAL DETAILS
      if (Array.isArray(item.JournalDetails)) {

        item.JournalDetails.forEach((jd: any) => {

          const journalRow = worksheet.addRow([

            '',
            `    ${jd.AccountName || ''} - ${jd.Narration || ''}`,
            'Journal Account',
            '',
            Number(jd.Debit) || '',
            Number(jd.Credit) || '',
            '',
            ''

          ]);

          this.applyBorder(journalRow);

          journalRow.font = {
            italic: true,
            color: { argb: '76539A' }
          };

        });

      }

    });

    // TOTAL
    const totalRow = worksheet.addRow([

      '',
      'TOTAL',
      '',
      '',
      this.totalDR,
      this.totalCR,
      this.closingBalance,
      this.closingType

    ]);

    totalRow.font = {
      bold: true
    };

    this.applyBorder(totalRow);

    // Number formatting
    worksheet.eachRow((row: any, rowNumber: number) => {

      if (rowNumber > 4) {

        [5, 6, 7].forEach((columnNumber: number) => {

          row.getCell(columnNumber).numFmt =
            '#,##0.00;[Red]-#,##0.00';

          row.getCell(columnNumber).alignment = {
            horizontal: 'right',
            vertical: 'middle'
          };

        });

      }

    });

    worksheet.pageSetup.printArea =
      `A1:H${worksheet.rowCount}`;

    // DOWNLOAD
    try {

      const buffer = await workbook.xlsx.writeBuffer();

      const blob = new Blob([buffer], {

        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

      });

      const fileName =
        `Ledger_${(this.accountName || 'Account').replace(/[^a-z0-9]/gi, '_')}.xlsx`;

      FileSaver.saveAs(blob, fileName);

    } catch (error) {

      console.error('Excel Export Error:', error);

      alert('Excel export failed.');

    }

  }

}
