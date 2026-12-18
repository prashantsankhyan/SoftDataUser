import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxPrintModule } from 'ngx-print';
import { MaterialModule } from '../../../material.module';
import { AllApiService } from '../../../_core/_service/all-api.service';
import { MatDialog } from '@angular/material/dialog';
  import { Subscription, asyncScheduler } from 'rxjs';
  
  import * as ExcelJS from 'exceljs';
  import * as FileSaver from 'file-saver';
import { ApiUrl } from '../../../_core/apiUrl';
import { AddEditAccount } from '../../account-master/add-edit-account/add-edit-account';
import { AddEditSale } from '../../sale-master/add-edit-sale/add-edit-sale';
import { AddEditPurchaseMaster } from '../../purchase-master/add-edit-purchase-master/add-edit-purchase-master';
import { AddEditPaymentReceipt } from '../../payment-receipt/add-edit-payment-receipt/add-edit-payment-receipt';
import { AddEditDabitNote } from '../../dabit-note/add-edit-dabit-note/add-edit-dabit-note';
import { AddEditCreditNote } from '../../credit-note/add-edit-credit-note/add-edit-credit-note';
import { AddEditJournalVoucher } from '../../journal-voucher/add-edit-journal-voucher/add-edit-journal-voucher';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
@Component({
  selector: 'app-normal-ledger',
  imports: [
      CommonModule,
      MaterialModule,
      ReactiveFormsModule,
      FormsModule,
      
      NgxPrintModule
    ],
  templateUrl: './normal-ledger.html',
  styleUrl: './normal-ledger.scss',
})
export class NormalLedger {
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
  allLedgerDetails: any[] = []; // API se aane wale full rows ka backup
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
  const query = String(this.ledgerSearchText || '').toLowerCase().trim();

  if (!query) {
    this.listOfReceiptData = [...this.allLedgerDetails];
    this.calculateTotals(this.listOfReceiptData);
    this.cdr.markForCheck();
    return;
  }

  this.listOfReceiptData = this.allLedgerDetails.filter((item: any) => {
    const sourceType = String(item?.SourceType || '').toUpperCase();
    if (sourceType === 'OPENING') {
      return true;
    }

    const voucherNo = String(item?.VoucherNo || '').toLowerCase();
    const particulars = String(item?.Particulars || '').toLowerCase();
    const narration = String(item?.Narration || '').toLowerCase();

    return (
      voucherNo.includes(query) ||
      particulars.includes(query) ||
      narration.includes(query)
    );
  });

  this.calculateTotals(this.listOfReceiptData);
  this.cdr.markForCheck();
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

                  const rawDetails = Array.isArray(data?.Details) ? data.Details : [];
this.allLedgerDetails = [...rawDetails];
this.listOfReceiptData = [...rawDetails];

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

    private toAmount(value: any): number {
  return Number(value) || 0;
}

private escapeHtml(value: any): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

private getLedgerExportEntries(): any[] {
  return (Array.isArray(this.listOfReceiptData)
    ? this.listOfReceiptData
    : []
  ).filter((item: any) => {
    const sourceType = String(item?.SourceType || '').trim().toUpperCase();
    const particulars = String(item?.Particulars || '').trim().toUpperCase();
    const voucherType = String(item?.VoucherType || '').trim().toUpperCase();

    // Opening Balance is already added separately.
    return !(
      sourceType === 'OPENING' ||
      (particulars === 'OPENING BALANCE' && voucherType === 'OPENING')
    );
  });
}async exportToPDF(): Promise<void> {

  if (!this.selectedAccount) {
    alert('Please select account first.');
    return;
  }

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

  const amount = (value: any): string => {
    const number = this.toAmount(value);
    return number > 0 ? number.toFixed(2) : '';
  };

  const body: any[] = [];

  // OPENING BALANCE
  body.push([
    '-',
    `Opening Balance: ${accountName}`,
    'Opening',
    '-',
    this.openingType === 'DR'
      ? this.toAmount(this.openingBalance).toFixed(2)
      : '',
    this.openingType === 'CR'
      ? this.toAmount(this.openingBalance).toFixed(2)
      : '',
    this.toAmount(this.openingBalance).toFixed(2),
    this.openingType || ''
  ]);

  // LEDGER TRANSACTIONS
  const ledgerEntries = this.getLedgerExportEntries();

  ledgerEntries.forEach((item: any) => {

    const particulars = item.Particulars || item.Narration || '---';

    const narration =
      item.Narration &&
      item.Narration !== item.Particulars
        ? `\n${item.Narration}`
        : '';

    // MAIN VOUCHER ROW
    body.push([
      this.formatExcelDate(item.ReceiptDate),
      `${particulars}${narration}`,
      item.VoucherType || item.SourceType || '',
      item.VoucherNo || '',
      amount(item.Debit),
      amount(item.Credit),
      this.toAmount(item.Balance).toFixed(2),
      item.BalanceType || ''
    ]);

    // GST DETAILS - same position as HTML ledger
    if (Array.isArray(item.GSTDetails)) {

      item.GSTDetails.forEach((gst: any) => {

        body.push([
          '',
          `   ${gst.Narration || 'GST Detail'}`,
          'GST Detail',
          '',
          '',
          '',
          this.toAmount(gst.RowTotal).toFixed(2),
          ''
        ]);

      });

    }

    // JOURNAL DETAILS - same columns as HTML ledger
    if (Array.isArray(item.JournalDetails)) {

      item.JournalDetails.forEach((jd: any) => {

        body.push([
          '',
          `${jd.AccountName || ''}${jd.Narration ? '\n' + jd.Narration : ''}`,
          'Journal Account',
          '',
          amount(jd.Debit),
          amount(jd.Credit),
          '',
          ''
        ]);

      });

    }

  });

  // TOTAL ROW
  body.push([
    '',
    'TOTAL',
    '',
    '',
    this.toAmount(this.totalDR).toFixed(2),
    this.toAmount(this.totalCR).toFixed(2),
    this.toAmount(this.closingBalance).toFixed(2),
    this.closingType || ''
  ]);

  autoTable(doc, {

    startY: 29,

    head: [[
      'Date',
      'Particulars',
      'Vch. Type',
      'Vch. No.',
      'Debit',
      'Credit',
      'Balance',
      'Type'
    ]],

    body,

    theme: 'grid',

    margin: {
      top: 29,
      bottom: 9,
      left: 7,
      right: 7
    },

    styles: {
      font: 'helvetica',
      fontSize: 7,
      cellPadding: 1.4,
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
      0: { cellWidth: 20 },
      1: { cellWidth: 95 },
      2: { cellWidth: 30 },
      3: { cellWidth: 25 },
      4: { cellWidth: 28, halign: 'right' },
      5: { cellWidth: 28, halign: 'right' },
      6: { cellWidth: 35, halign: 'right' },
      7: { cellWidth: 15, halign: 'center' }
    },

    didParseCell: (data: any) => {

      if (data.section !== 'body') {
        return;
      }

      const rowIndex = data.row.index;
      const row = data.row.raw as any[];

      // Opening and Total rows
      if (
        rowIndex === 0 ||
        rowIndex === body.length - 1
      ) {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fillColor = [233, 237, 242];
      }

      // GST and Journal detail rows
      else if (
        row[2] === 'GST Detail' ||
        row[2] === 'Journal Account'
      ) {
        data.cell.styles.fontSize = 6.5;
        data.cell.styles.textColor = [80, 95, 110];
      }

      // Debit column
      if (data.column.index === 4 && rowIndex > 0) {
        data.cell.styles.textColor = [190, 55, 55];
      }

      // Credit column
      if (data.column.index === 5 && rowIndex > 0) {
        data.cell.styles.textColor = [30, 130, 75];
      }

    },

    showHead: 'everyPage',
    pageBreak: 'auto',
    rowPageBreak: 'avoid',

    didDrawPage: (data: any) => {

      // COMPANY HEADER
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(30, 45, 65);

      doc.text(companyName, pageWidth / 2, 7, {
        align: 'center'
      });

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(80, 80, 80);

      doc.text(companyAddress, pageWidth / 2, 11, {
        align: 'center'
      });

      doc.text(
        `${gstNumber}     ${mobile}`,
        pageWidth / 2,
        14,
        { align: 'center' }
      );

      doc.setDrawColor(100, 110, 125);
      doc.line(7, 16, pageWidth - 7, 16);

      // REPORT TITLE
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(30, 45, 65);

      doc.text('LEDGER REPORT', pageWidth / 2, 21, {
        align: 'center'
      });

      // ACCOUNT AND PERIOD
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);

      doc.text(`Account: ${accountName}`, 7, 26);

      doc.text(
        `From: ${this.fromDate || 'All'}   To: ${this.toDate || 'All'}`,
        pageWidth - 7,
        26,
        { align: 'right' }
      );

      // FOOTER
      const pageNumber =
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
        `Page ${pageNumber}`,
        pageWidth - 7,
        pageHeight - 2,
        { align: 'right' }
      );

    }

  });

  const fileName =
    `Ledger_${accountName.replace(/[^a-z0-9]/gi, '_')}.pdf`;

  doc.save(fileName);
}
async printLedger(): Promise<void> {

  if (!this.selectedAccount) {
    alert('Please select account first.');
    return;
  }

  const accountName = this.escapeHtml(this.accountName || 'Account');

  const companyName = 'SOFT DATA';
  const companyAddress = 'Company Address';
  const gstNumber = 'GSTIN: __________';
  const mobile = 'Mobile: __________';

  const amount = (value: any): string => {
    const number = this.toAmount(value);
    return number > 0 ? number.toFixed(2) : '';
  };

  let rows = '';

  // OPENING BALANCE
  rows += `
    <tr class="opening-balance">
      <td>-</td>
      <td><strong>Opening Balance: ${accountName}</strong></td>
      <td>Opening</td>
      <td>-</td>
      <td class="number debit">
        ${this.openingType === 'DR'
          ? this.toAmount(this.openingBalance).toFixed(2)
          : ''}
      </td>
      <td class="number credit">
        ${this.openingType === 'CR'
          ? this.toAmount(this.openingBalance).toFixed(2)
          : ''}
      </td>
      <td class="number">
        ${this.toAmount(this.openingBalance).toFixed(2)}
      </td>
      <td>${this.escapeHtml(this.openingType)}</td>
    </tr>
  `;

  // TRANSACTIONS
  const ledgerEntries = this.getLedgerExportEntries();

  ledgerEntries.forEach((item: any) => {

    const particulars = this.escapeHtml(
      item.Particulars || item.Narration || '---'
    );

    const narration =
      item.Narration &&
      item.Narration !== item.Particulars
        ? `<small class="narration">${this.escapeHtml(item.Narration)}</small>`
        : '';

    rows += `
      <tr class="ledger-row">
        <td>${this.formatExcelDate(item.ReceiptDate)}</td>

        <td>
          <strong>${particulars}</strong>
          ${narration}
        </td>

        <td>${this.escapeHtml(item.VoucherType || item.SourceType || '')}</td>

        <td>${this.escapeHtml(item.VoucherNo || '')}</td>

        <td class="number debit">${amount(item.Debit)}</td>

        <td class="number credit">${amount(item.Credit)}</td>

        <td class="number balance">
          ${this.toAmount(item.Balance).toFixed(2)}
        </td>

        <td>${this.escapeHtml(item.BalanceType || '')}</td>
      </tr>
    `;

    // GST DETAILS
    if (Array.isArray(item.GSTDetails)) {

      item.GSTDetails.forEach((gst: any) => {

        rows += `
          <tr class="detail-row gst-detail-row">
            <td></td>
            <td class="indent">
              ${this.escapeHtml(gst.Narration || 'GST Detail')}
            </td>
            <td>GST Detail</td>
            <td></td>
            <td></td>
            <td></td>
            <td class="number">
              ${this.toAmount(gst.RowTotal).toFixed(2)}
            </td>
            <td></td>
          </tr>
        `;

      });

    }

    // JOURNAL DETAILS
    if (Array.isArray(item.JournalDetails)) {

      item.JournalDetails.forEach((jd: any) => {

        rows += `
          <tr class="detail-row journal-detail-row">
            <td></td>

            <td class="indent">
              <strong>${this.escapeHtml(jd.AccountName || '')}</strong>
              <small class="narration">
                ${this.escapeHtml(jd.Narration || '')}
              </small>
            </td>

            <td>Journal Account</td>

            <td></td>

            <td class="number debit">${amount(jd.Debit)}</td>

            <td class="number credit">${amount(jd.Credit)}</td>

            <td></td>

            <td></td>
          </tr>
        `;

      });

    }

  });

  // TOTAL ROW
  rows += `
    <tr class="total-row">
      <td></td>
      <td><strong>TOTAL</strong></td>
      <td></td>
      <td></td>
      <td class="number debit">
        ${this.toAmount(this.totalDR).toFixed(2)}
      </td>
      <td class="number credit">
        ${this.toAmount(this.totalCR).toFixed(2)}
      </td>
      <td class="number">
        ${this.toAmount(this.closingBalance).toFixed(2)}
      </td>
      <td>${this.escapeHtml(this.closingType)}</td>
    </tr>
  `;

  const printWindow = window.open(
    '',
    '_blank',
    'width=1200,height=800'
  );

  if (!printWindow) {
    alert('Please allow pop-ups for printing.');
    return;
  }

  printWindow.document.open();

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Ledger Report</title>

      <style>

        @page {
          size: 297mm 170.83mm;
          margin: 4mm;
        }

        * {
          box-sizing: border-box;
        }

        body {
          font-family: Arial, sans-serif;
          color: #232d3c;
          margin: 0;
          font-size: 9px;
        }

        .header {
          text-align: center;
          margin-bottom: 5px;
        }

        .company-name {
          font-size: 18px;
          font-weight: bold;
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
        }

        .account-info {
          display: flex;
          justify-content: space-between;
          font-size: 9px;
          margin-bottom: 6px;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
        }

        th {
          background: #26364a !important;
          color: white !important;
          font-weight: bold;
          text-align: center;
          padding: 5px 3px;
          border: 1px solid #bec6d2;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }

        td {
          border: 1px solid #bec6d2;
          padding: 3px;
          vertical-align: middle;
          overflow-wrap: anywhere;
        }

        .number {
          text-align: right;
          white-space: nowrap;
        }

        .debit {
          color: #be3737;
        }

        .credit {
          color: #1e824b;
        }

        .narration {
          display: block;
          color: #687586;
          font-size: 8px;
          margin-top: 2px;
        }

        .detail-row {
          color: #52677f;
          font-size: 8px;
        }

        .indent {
          padding-left: 15px;
        }

        .opening-balance {
          font-weight: bold;
          background: #f0f3f7 !important;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }

        .total-row {
          font-weight: bold;
          background: #e9edf2 !important;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }

        .footer {
          margin-top: 6px;
          border-top: 1px solid #bec6d2;
          padding-top: 4px;
          font-size: 8px;
          text-align: center;
        }

        @media print {
          thead {
            display: table-header-group;
          }

          tr {
            page-break-inside: avoid;
          }
        }

      </style>
    </head>

    <body>

      <div class="header">
        <div class="company-name">${companyName}</div>
        <div class="company-address">${companyAddress}</div>
        <div class="company-info">
          ${gstNumber} &nbsp;&nbsp;&nbsp; ${mobile}
        </div>
      </div>

      <div class="line"></div>

      <div class="report-title">LEDGER REPORT</div>

      <div class="account-info">
        <span><b>Account:</b> ${accountName}</span>
        <span>
          <b>From:</b> ${this.escapeHtml(this.fromDate || 'All')}
          &nbsp;&nbsp;
          <b>To:</b> ${this.escapeHtml(this.toDate || 'All')}
        </span>
      </div>

      <table>

        <colgroup>
          <col style="width:7%">
          <col style="width:32%">
          <col style="width:10%">
          <col style="width:10%">
          <col style="width:11%">
          <col style="width:11%">
          <col style="width:13%">
          <col style="width:6%">
        </colgroup>

        <thead>
          <tr>
            <th>Date</th>
            <th>Particulars</th>
            <th>Vch. Type</th>
            <th>Vch. No.</th>
            <th>Debit</th>
            <th>Credit</th>
            <th>Balance</th>
            <th>Type</th>
          </tr>
        </thead>

        <tbody>
          ${rows}
        </tbody>

      </table>

      <div class="footer">
        Computer Generated Ledger Statement
      </div>

      <script>
        window.onload = function() {
          window.focus();
          window.print();

          window.onafterprint = function() {
            window.close();
          };
        };
      </script>

    </body>
    </html>
  `);

  printWindow.document.close();
}
  }
