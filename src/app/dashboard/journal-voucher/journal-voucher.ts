import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { MaterialModule } from '../../material.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AllApiService } from '../../_core/_service/all-api.service';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { ApiUrl } from '../../_core/apiUrl';
import { AddEditJournalVoucher } from './add-edit-journal-voucher/add-edit-journal-voucher';
import { DeleteJournalVoucher } from './delete-journal-voucher/delete-journal-voucher';
import { Title } from '@angular/platform-browser';
@Component({
  selector: 'app-journal-voucher',
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    FormsModule
  ],
  templateUrl: './journal-voucher.html',
  styleUrl: './journal-voucher.scss',
})
export class JournalVoucher {

  showSpinner = true;

  companyId: any;
  permission: any;

  searchText: string = '';
  currentIndianDate: string = '';

  alphabets: string[] = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  // Filtered data shown in UI
  listOfData: any[] = [];

  // Complete API data
  originalList: any[] = [];

  selectedRowIndex = -1;

  constructor(
    private api: AllApiService,
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog,
    private router: Router,
    private titleService: Title
  ) {}

  ngOnInit(): void {
    this.titleService.setTitle('Journal Voucher | SoftData');
    this.getLoggedUser();
    this.getPermissions();
    this.getAllData();
     this.currentIndianDate = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(new Date());
  }


  // =========================================
  // LOGGED USER
  // =========================================

  getLoggedUser() {

    const user = localStorage.getItem('loggedUser');

    this.companyId =
      JSON.parse(user || '{}')?.companyId;

    return user
      ? JSON.parse(user)
      : null;
  }


  // =========================================
  // PERMISSIONS
  // =========================================

  getPermissions() {
    this.permission = localStorage.getItem('permissions');
  }


  // =========================================
  // GET JOURNAL VOUCHERS
  // =========================================

  getAllData() {

    this.showSpinner = true;

    this.api
      .getAllDataId(
        ApiUrl.getJouralVoucherByCompanyId,
        this.companyId
      )
      .subscribe({
        next: (res: any) => {

          console.log('Journal Voucher API Response:', res);

          /*
           * Your API response is directly:
           *
           * [
           *   {
           *     id: 7,
           *     companyId: 1,
           *     type: 0,
           *     date: "...",
           *     day: "...",
           *     seriaNumber: "...",
           *     dTotal: 0,
           *     cTotal: 0,
           *     details: [...]
           *   }
           * ]
           */

          const vouchers = Array.isArray(res)
            ? res
            : res?.data ?? [];


          // =========================================
          // MAP API DATA
          // =========================================

          const mapped = vouchers.map((m: any) => ({

            ...m,

            // Expand when more than one detail
            expanded:
              (m.details?.length || 0) > 1,

            details:
              (m.details || []).map((d: any) => ({

                ...d,

                // UI friendly properties
                Name: d.accountName || '',

                AccountName:
                  d.accountName || '',

                AccountId:
                  d.accountId || 0,

                Station:
                  d.station || '',

                Narration:
                  d.narration || '',

                Debit:
                  Number(d.debit || 0),

                Credit:
                  Number(d.credit || 0)

              }))

          }));


          // =========================================
          // SORT LATEST FIRST
          // =========================================

          this.originalList = mapped.sort(
            (a: any, b: any) =>
              this.parseDate(b.date) -
              this.parseDate(a.date)
          );


          // Copy for display
          this.listOfData = [
            ...this.originalList
          ];


          this.showSpinner = false;

          this.cdr.detectChanges();
        },

        error: (error: any) => {

          console.error(
            'Error loading Journal Vouchers:',
            error
          );

          this.originalList = [];
          this.listOfData = [];

          this.showSpinner = false;

          this.cdr.detectChanges();
        }
      });
  }


  // =========================================
  // PARSE DATE
  // =========================================

  parseDate(dateStr: string): number {

    if (!dateStr) {
      return 0;
    }

    const date = new Date(dateStr);

    return isNaN(date.getTime())
      ? 0
      : date.getTime();
  }


  // =========================================
  // SEARCH FILTER
  // =========================================

  applyFilter() {

    const text =
      this.searchText
        .trim()
        .toLowerCase();


    // Empty search
    if (!text) {

      this.listOfData = [
        ...this.originalList
      ];

      this.selectedRowIndex =
        this.listOfData.length > 0
          ? 0
          : -1;

      return;
    }


    this.listOfData =
      this.originalList.filter(
        (row: any) => {

          // Get account names from details
          const accountNames =
            (row.details || [])
              .map((d: any) =>
                d.accountName || ''
              )
              .join(' ');


          // Get stations
          const stations =
            (row.details || [])
              .map((d: any) =>
                d.station || ''
              )
              .join(' ');


          // Get narrations
          const narrations =
            (row.details || [])
              .map((d: any) =>
                d.narration || ''
              )
              .join(' ');


          const searchableText = `

            ${row.id || ''}

            ${row.seriaNumber || ''}

            ${row.date || ''}

            ${row.day || ''}

            ${row.type || ''}

            ${row.dTotal || ''}

            ${row.cTotal || ''}

            ${accountNames}

            ${stations}

            ${narrations}

          `.toLowerCase();


          return searchableText.includes(text);
        }
      );


    this.selectedRowIndex =
      this.listOfData.length > 0
        ? 0
        : -1;
  }


  // =========================================
  // ALPHABET FILTER
  // =========================================

  filterByAlphabet(letter: string) {

    this.searchText = '';


    this.listOfData =
      this.originalList.filter(
        (item: any) => {

          const accountNames =
            (item.details || [])
              .map((d: any) =>
                d.accountName || ''
              )
              .join(' ');


          return accountNames
            .toUpperCase()
            .startsWith(letter);
        }
      );


    if (this.listOfData.length === 1) {

      this.selectedRowIndex = 0;

    } else {

      this.selectedRowIndex = -1;

    }
  }


  // =========================================
  // RESET FILTER
  // =========================================

  resetFilter() {

    this.searchText = '';

    this.listOfData = [
      ...this.originalList
    ];

    this.selectedRowIndex = -1;
  }


  // =========================================
  // OPEN SELECTED VOUCHER
  // =========================================

  openSelectedAccount() {

    if (this.listOfData.length === 1) {

      this.addEditData(
        this.listOfData[0]
      );
    }
  }


  // =========================================
  // ADD / EDIT JOURNAL VOUCHER
  // =========================================

  addEditData(data?: any) {

    const dialogRef =
      this.dialog.open(
        AddEditJournalVoucher,
        {
          width: '80vw',
          maxWidth: '1200px',
          data: data || null
        }
      );


    dialogRef
      .afterClosed()
      .subscribe(result => {

        if (result) {

          this.getAllData();

        }

      });
  }


deleteData(row: any) {

  const dialogRef = this.dialog.open(DeleteJournalVoucher, {
    width: '360px',
    disableClose: true,
    data: row.id
  });

  dialogRef.afterClosed().subscribe(result => {

    if (result?.success === true) {

      this.getAllData();

    }

  });
}

}