
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { MaterialModule } from '../../material.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AddEditPaymentReceiptHeading } from './add-edit-payment-receipt-heading/add-edit-payment-receipt-heading';
import { DeletePaymentReceiptHeading } from './delete-payment-receipt-heading/delete-payment-receipt-heading';
import { ApiUrl } from '../../_core/apiUrl';
import { AllApiService } from '../../_core/_service/all-api.service';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-payment-receipt-heading',
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    FormsModule
  ],
  templateUrl: './payment-receipt-heading.html',
  styleUrl: './payment-receipt-heading.scss',
})
export class PaymentReceiptHeading {

  showSpinner = true;
  companyId: any;
  permission: any;
  searchText: string = '';

  alphabets: string[] = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  listOfData: any[] = [];
  originalList: any[] = [];

  constructor(
    private api: AllApiService,
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog,
    private router: Router,
    private titleService: Title
  ) {}

  ngOnInit(): void {
    this.titleService.setTitle('Payment Receipt Heading | SoftData');

    this.getLoggedUser();
    this.getPermissions();
    this.getAllData();
  }

  getLoggedUser() {
    const user = localStorage.getItem('loggedUser');

    this.companyId = JSON.parse(user || '{}').companyId;

    return user ? JSON.parse(user) : null;
  }

  getPermissions() {
    this.permission = localStorage.getItem('permissions');
  }

  getAllData() {
    this.showSpinner = true;

    this.api
      .getAllDataId(
        ApiUrl.getPaymentReceiptHeadingByCompanyId,
        this.companyId
      )
      .subscribe({
        next: (res: any) => {

          // API may return an array directly or inside res.data
          const data = Array.isArray(res)
            ? res
            : Array.isArray(res?.data)
              ? res.data
              : [];

          this.originalList = data
            .filter((x: any) =>
              x.companyId === 0 ||
              x.companyId === this.companyId
            )
            .sort((a: any, b: any) =>
              (a.invoiceHeading || '').localeCompare(
                b.invoiceHeading || ''
              )
            );

          this.listOfData = [...this.originalList];

          this.showSpinner = false;
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          console.error('Error loading Payment Receipt Heading:', err);

          this.listOfData = [];
          this.originalList = [];
          this.showSpinner = false;

          this.cdr.detectChanges();
        }
      });
  }

  applyFilter() {
    const text = this.searchText.toLowerCase().trim();

    this.listOfData = this.originalList.filter(item =>
      item.invoiceHeading?.toLowerCase().includes(text) ||
      item.prefix?.toLowerCase().includes(text) ||
      item.suffix?.toLowerCase().includes(text)
    );
  }

  filterByAlphabet(letter: string) {
    this.searchText = '';

    this.listOfData = this.originalList.filter(item =>
      item.invoiceHeading
        ?.toUpperCase()
        .startsWith(letter)
    );
  }

  resetFilter() {
    this.searchText = '';
    this.listOfData = [...this.originalList];
  }

  addEditData(data?: any) {
    const dialogRef = this.dialog.open(
      AddEditPaymentReceiptHeading,
      {
        width: '500px',
        data: data || null
      }
    );

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.getAllData();
      }
    });
  }

  deleteData(row: any) {
    const dialogRef = this.dialog.open(
      DeletePaymentReceiptHeading,
      {
        width: '360px',
        disableClose: true,
        data: row.paymentReceiptHeadingId
      }
    );

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.getAllData();
      }
    });
  }
}
