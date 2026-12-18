
  import { CommonModule } from '@angular/common';
  import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
  import {
    FormControl,
    FormsModule,
    ReactiveFormsModule
  } from '@angular/forms';
  import { MatDialog } from '@angular/material/dialog';
  import { NgxPrintModule } from 'ngx-print';
  import { Subscription, asyncScheduler } from 'rxjs';
  import { finalize, observeOn } from 'rxjs/operators';

  import * as ExcelJS from 'exceljs';
  import * as FileSaver from 'file-saver';

  import { MaterialModule } from '../../material.module';
  import { ApiUrl } from '../../_core/apiUrl';
  import { AllApiService } from '../../_core/_service/all-api.service';

  import { AddEditAccount } from '../account-master/add-edit-account/add-edit-account';
  import { AddEditSale } from '../sale-master/add-edit-sale/add-edit-sale';
  import { AddEditPurchaseMaster } from '../purchase-master/add-edit-purchase-master/add-edit-purchase-master';
  import { AddEditPaymentReceipt } from '../payment-receipt/add-edit-payment-receipt/add-edit-payment-receipt';
  import { AddEditDabitNote } from '../dabit-note/add-edit-dabit-note/add-edit-dabit-note';
  import { AddEditCreditNote } from '../credit-note/add-edit-credit-note/add-edit-credit-note';
  import { AddEditJournalVoucher } from '../journal-voucher/add-edit-journal-voucher/add-edit-journal-voucher';
  import { FullLedgerDetails } from '../full-ledger-details/full-ledger-details';
import { RouterModule, RouterOutlet } from '@angular/router';

  @Component({
    selector: 'app-account-name-ledger',
    standalone: true,
    imports: [
      CommonModule,
      MaterialModule,
      ReactiveFormsModule,
      FormsModule,
      RouterModule,
    RouterOutlet,
      NgxPrintModule
    ],
    templateUrl: './account-name-ledger.html',
    styleUrl: './account-name-ledger.scss'
  })
  export class AccountNameLedger implements OnInit, OnDestroy {

  showSpinner = false;
  isAccountLoading = false;
  isLedgerLoading = false;

  companyId: any;
  permission: any;

  accountControl = new FormControl<any>('');

  accountSearchText = '';
  ledgerSearchText = '';

  listOfData: any[] = [];
  originalList: any[] = [];

  selectedAccount: any = null;

  listOfReceiptData: any[] = [];

  openingBalance: number = 0;
  closingBalance: number = 0;

  _id: number = 0;

  openingType = '';
  closingType = '';
  accountName = '';

  totalCR = 0;
  totalDR = 0;
  grandTotal = 0;

  fromDate = '';
  toDate = '';

  private ledgerRequestId = 0;
  private isComponentDestroyed = false;
  ledgerDataReady = false;
  private accountSearchSubscription?: Subscription;
  private ledgerRequestSubscription?: Subscription;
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

      this.accountSearchSubscription =
        this.accountControl.valueChanges.subscribe(value => {
          this.onAccountControlChange(value);
        });

      this.getAllData();
    }

  ngOnDestroy(): void {

    this.isComponentDestroyed = true;

    this.ledgerRequestId++;

    this.accountSearchSubscription?.unsubscribe();

    this.ledgerRequestSubscription?.unsubscribe();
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
    // ACCOUNT ID
    // =====================================================

    getAccountId(account: any): number {

      return Number(
        account?._id ||
        account?.id ||
        account?.accountId ||
        account?.accountID ||
        account?.AccountId ||
        account?.AccountID ||
        0
      );
    }

    // =====================================================
    // GET ALL ACCOUNTS
    // =====================================================

  
  getAllData(): void {
    this.isAccountLoading = true;

    this.api.getAllDataId(
      ApiUrl.listOfAccount,
      this.companyId
    ).subscribe({
      next: (res: any) => {
        const accounts = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
            ? res
            : [];

        const filtered = accounts
          .filter((x: any) =>
            Number(x.companyId) === 0 ||
            Number(x.companyId) === Number(this.companyId)
          )
          .sort((a: any, b: any) =>
            String(a.accountName || '').localeCompare(
              String(b.accountName || '')
            )
          );

        this.originalList = [...filtered];
        this.listOfData = [...filtered];

        this.isAccountLoading = false;
        this.cdr.markForCheck();
      },

      error: (err: any) => {
        console.error('Account List Error:', err);

        this.originalList = [];
        this.listOfData = [];
        this.isAccountLoading = false;

        this.cdr.markForCheck();
      }
    });
  }



    // =====================================================
    // ACCOUNT AUTOCOMPLETE SEARCH
    // =====================================================

    onAccountControlChange(value: any): void {

      // Object means autocomplete selected account.
      // Do not treat object as search text.
      if (value && typeof value === 'object') {
        return;
      }

      const searchText = String(value || '');

      this.accountSearchText = searchText;

      const search = searchText.toLowerCase().trim();

      // Clear selected account when user starts typing
      if (
        this.selectedAccount &&
        search !== String(
          this.selectedAccount.accountName || ''
        ).toLowerCase().trim()
      ) {

        this.selectedAccount = null;

        this.clearLedgerData();

      }

      this.listOfData = this.originalList.filter(
        (account: any) =>
          String(account.accountName || '')
            .toLowerCase()
            .includes(search)
      );
    }

    // =====================================================
    // DISPLAY ACCOUNT
    // =====================================================

    displayAccount(account: any): string {

      if (!account) {
        return '';
      }

      return typeof account === 'string'
        ? account
        : account.accountName || '';
    }

    // =====================================================
    // SELECT ACCOUNT
    // =====================================================

  onSelectAccount(account: any): void {

    if (!account || typeof account !== 'object') {
      return;
    }

    this.selectedAccount = account;

    this.accountName = account.accountName || '';

    this.accountSearchText = account.accountName || '';

    this.accountControl.setValue(account, {
      emitEvent: false
    });

    this.listOfData = [...this.originalList];

    this.clearLedgerData();

    // Clear ke baad account name restore
    this.accountName = account.accountName || '';

    const accountId = this.getAccountId(account);

    if (!accountId) {
      console.error('Invalid selected account:', account);
      return;
    }

    this.getPaymentReceiptDataByAccountId(accountId);
  }
    // =====================================================
    // CLEAR LEDGER DATA
    // =====================================================

  clearLedgerData(): void {

    this.listOfReceiptData = [];

    this.openingBalance = 0;
    this.closingBalance = 0;

    this.openingType = '';
    this.closingType = '';

    this._id = 0;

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
      return `${item?.TaxableValueId || ''}_${index}`;
    }

    trackByJournal(index: number, item: any): any {
      return item?.AccountId || index;
    }

    // =====================================================
    // LEDGER ROW CLICK
    // =====================================================

    onLedgerRowClick(item: any): void {

      if (!item) {
        return;
      }

      if (
        String(item.SourceType || '').toUpperCase() === 'OPENING'
      ) {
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

      if (
        !this.ledgerSearchText?.trim() &&
        this.selectedAccount
      ) {
        this.applyLedgerFilter();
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

    // =====================================================
    // FORMAT DATE INPUT
    // =====================================================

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


  getPaymentReceiptDataByAccountId(id: number): void {
      if (!id || id <= 0) {
        this.clearLedgerData();
        this.isLedgerLoading = false;
        this.showSpinner = false;
        this.cdr.markForCheck();
        return;
      }

      const requestId = ++this.ledgerRequestId;
      this.ledgerRequestSubscription?.unsubscribe();

      this.clearLedgerData();
      this.showSpinner = true;
      this.isLedgerLoading = true;
      this.ledgerDataReady = false;
      this.cdr.markForCheck();

      const params = {
        searchText: this.ledgerSearchText?.trim() || '',
        fromDate: this.convertToApiDate(this.fromDate),
        toDate: this.convertToApiDate(this.toDate)
      };

      this.ledgerRequestSubscription = this.api
        .getWithParams(`${ApiUrl.getDataBaseOfAccountPaymentReceipt}/${id}`, params)
        .subscribe({
          next: (res: any) => {
            if (requestId !== this.ledgerRequestId || this.isComponentDestroyed) {
              return;
            }

            try {
              let data = res?.data;
              if (typeof data === 'string') {
                data = JSON.parse(data);
              }

              if (!res?.success || !data || typeof data !== 'object') {
                this.clearLedgerData();
              } else {
                this._id = Number(data?._id ?? id);
                this.accountName =
                  data?.accountName || this.selectedAccount?.accountName || '';

                this.openingBalance = Number(data?.opBalance ?? 0);
                this.openingType = String(data?.openingBalanceType || '')
                  .trim()
                  .toUpperCase();

                this.closingBalance = Number(data?.clsBalance ?? 0);
                this.closingType = String(data?.closingBalanceType || '')
                  .trim()
                  .toUpperCase();

                this.listOfReceiptData = Array.isArray(data?.Details)
                  ? data.Details
                  : [];

                this.calculateTotals(this.listOfReceiptData);
              }
            } catch (error) {
              console.error('Ledger Response Error:', error);
              this.clearLedgerData();
            } finally {
              this.showSpinner = false;
              this.isLedgerLoading = false;
              this.ledgerDataReady = true;
              this.cdr.markForCheck(); // <-- Schedule safely instead of detectChanges()
            }
          },
          error: (err: any) => {
            if (requestId !== this.ledgerRequestId || this.isComponentDestroyed) {
              return;
            }

            console.error('Ledger API Error:', err);
            this.clearLedgerData();
            this.showSpinner = false;
            this.isLedgerLoading = false;
            this.ledgerDataReady = true;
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

      const opening = Number(this.openingBalance) || 0;

      if (this.openingType === 'CR') {

        this.totalCR += opening;

      } else if (this.openingType === 'DR') {

        this.totalDR += opening;

      }

      if (!Array.isArray(data)) {

        this.grandTotal = this.totalDR + this.totalCR;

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

      

      this.accountSearchText = '';

      this.accountControl.setValue('', {
        emitEvent: false
      });

      this.selectedAccount = null;

      this.listOfData = [...this.originalList];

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

          const selectedId = this.getAccountId(
            this.selectedAccount
          );

          if (selectedId) {
            this.getPaymentReceiptDataByAccountId(selectedId);
          }

        }

      });
    }

    // =====================================================
    // ADD / EDIT ALL VOUCHERS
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

      const workbook = new ExcelJS.Workbook();

      const worksheet = workbook.addWorksheet('Ledger');

      worksheet.views = [{ showGridLines: false }];

      worksheet.pageSetup = {
        paperSize: 9,
        orientation: 'landscape',
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 0,
        horizontalCentered: true,
        verticalCentered: false
      };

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

      worksheet.mergeCells('A2:H2');

      worksheet.getCell('A2').value =
        `Account: ${this.accountName}`;

      worksheet.getCell('A2').font = {
        bold: true,
        size: 12
      };

      worksheet.mergeCells('A3:H3');

      worksheet.getCell('A3').value =
        `From: ${this.fromDate || '-'}    To: ${this.toDate || '-'}`;

      worksheet.addRow([]);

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

      // LEDGER TRANSACTIONS
      this.listOfReceiptData.forEach((item: any) => {

        if (
          String(item.SourceType || '').toUpperCase() === 'OPENING'
        ) {
          return;
        }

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
              'GST Detail',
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

      totalRow.font = { bold: true };

      this.applyBorder(totalRow);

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

      try {

        const buffer = await workbook.xlsx.writeBuffer();

        const blob = new Blob([buffer], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });

        const fileName =
          `Ledger_${(this.accountName || 'Account')
            .replace(/[^a-z0-9]/gi, '_')}.xlsx`;

        FileSaver.saveAs(blob, fileName);

      } catch (error) {

        console.error('Excel Export Error:', error);

        alert('Excel export failed.');

      }
    }
  }
