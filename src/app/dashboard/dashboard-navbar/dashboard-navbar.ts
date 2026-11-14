import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener,OnDestroy ,Renderer2} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { Router, RouterLink, RouterModule, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-dashboard-navbar',
 imports: [CommonModule,MatSidenavModule,MatMenuModule,MatIconModule ,MatButtonModule ,RouterOutlet,RouterLink,RouterModule,

  
 ],
  templateUrl: './dashboard-navbar.html',
  styleUrl: './dashboard-navbar.scss',
})
export class DashboardNavbar {
AccountId:any;
  userName:any;
  showFiller = true;
  nameOfTeam:any
  showSaleTeam = false;
  showClaimTeam = false;
  showSubmissionTeam =false;
  showTransactionTeam = false;
  isDropdownOpen: boolean = false;
   isDropdownOtherOpen: boolean = false;
  isNameDropdownOpen: boolean = false;
  isTransactionDropdownOpen: boolean = false;
  isLedgerTransaction: boolean = false;
  private tabCheckInterval: any;
  private tabHeartbeat: any;
private currentTabLockKey: string | null = null;
private currentTabLockId: string | null = null;
  constructor(public router: Router,
  private el: ElementRef,
  private renderer: Renderer2) {
    
   }

 
  ngOnInit(){
    this.userName = sessionStorage.getItem('UserName')
    this.getNameOfTeam();
    this.startVoucherHeartbeat();
  }
 
 toggleDropdown() {
  this.isDropdownOpen = !this.isDropdownOpen;
  this.isDropdownOtherOpen = false; // close other
    this.isLedgerTransaction = false;
    
}

toggleDropdownAnothrMenu() {
  this.isDropdownOtherOpen = !this.isDropdownOtherOpen;
  this.isDropdownOpen = false; // close first
  this.isTransactionDropdownOpen = false
 
   
     this.isLedgerTransaction = false;
       
}
  toggleDropdownForName() {
    this.isNameDropdownOpen = !this.isNameDropdownOpen;
    this.isTransactionDropdownOpen = false;
    this.isLedgerTransaction = false;

  }


  toggleTransaction(){
    this.isTransactionDropdownOpen = !this.isTransactionDropdownOpen
     this.isDropdownOtherOpen = false; // close other
     this.isLedgerTransaction = false
      this.isDropdownOpen = false; // close first
  }
    toggleLadger(){
    this.isLedgerTransaction = !this.isLedgerTransaction
     this.isDropdownOtherOpen = false; // close other
      this.isDropdownOpen = false; // close first
       this.isTransactionDropdownOpen  = false
  }
 
 

  getNameOfTeam(){
  this.nameOfTeam =  localStorage.getItem('teamName')
  
  if(this.nameOfTeam == 'Sale Team') {
    this.showSaleTeam = true

  }else if (this.nameOfTeam == 'Submission Team') {
    this.showSubmissionTeam = true

  }else if (this.nameOfTeam == 'Claim Team') {
    this.showClaimTeam = true;


  }else if (this.nameOfTeam == 'Transaction Team') {
   
    this.showTransactionTeam = true;

  }
 
  }



openPageInNewTab(route: string): void {

  const tabKey = 'opened_' + route.replace(/\//g, '_');

  // Check existing lock
  const existing = localStorage.getItem(tabKey);

  if (existing) {

    try {
      const lock = JSON.parse(existing);

      // Remove stale lock (30 seconds without heartbeat)
      if (Date.now() - lock.lastSeen > 30000) {
        localStorage.removeItem(tabKey);
      } else {
        alert('This page is already open in another tab.');
        return;
      }

    } catch {
      localStorage.removeItem(tabKey);
    }
  }

  const tabId = Date.now().toString() +
    Math.random().toString(36).substring(2);

  // Set initial lock
  localStorage.setItem(tabKey, JSON.stringify({
    id: tabId,
    lastSeen: Date.now()
  }));

  const url = window.location.origin +
    '/#/' + route + '?tabLockId=' + tabId;

  const newTab = window.open(url, '_blank');

  if (!newTab) {
    localStorage.removeItem(tabKey);
    alert('Please allow pop-ups in your browser.');
    return;
  }

  // Monitor closing
  const checkTab = window.setInterval(() => {

    if (newTab.closed) {

      const current = localStorage.getItem(tabKey);

      if (current) {
        try {
          if (JSON.parse(current).id === tabId) {
            localStorage.removeItem(tabKey);
          }
        } catch {
          localStorage.removeItem(tabKey);
        }
      }

      window.clearInterval(checkTab);
    }

  }, 1000);
}


// Start heartbeat in the newly opened voucher tab
startVoucherHeartbeat(): void {

  const params = this.router.parseUrl(this.router.url).queryParams;

  const tabId = params['tabLockId'];

  if (!tabId) return;

  const route = this.router.url.split('?')[0].replace(/^\/+/, '');

  const tabKey = 'opened_' + route.replace(/\//g, '_');

  this.currentTabLockKey = tabKey;
  this.currentTabLockId = tabId;

  const updateHeartbeat = () => {

    const current = localStorage.getItem(tabKey);

    if (!current) return;

    try {
      const lock = JSON.parse(current);

      if (lock.id === tabId) {
        localStorage.setItem(tabKey, JSON.stringify({
          id: tabId,
          lastSeen: Date.now()
        }));
      }

    } catch {
      console.error('Invalid voucher tab lock');
    }
  };

  updateHeartbeat();

  this.tabHeartbeat = window.setInterval(() => {
    updateHeartbeat();
  }, 5000);
}


// Release lock when voucher tab closes
@HostListener('window:beforeunload')
releaseVoucherLock(): void {

  if (this.tabHeartbeat) {
    window.clearInterval(this.tabHeartbeat);
  }

  if (!this.currentTabLockKey || !this.currentTabLockId) {
    return;
  }

  const current = localStorage.getItem(this.currentTabLockKey);

  if (current) {
    try {
      if (JSON.parse(current).id === this.currentTabLockId) {
        localStorage.removeItem(this.currentTabLockKey);
      }
    } catch {
      localStorage.removeItem(this.currentTabLockKey);
    }
  }
}

openPurchaseInNewTab(route: string): void {
  const url = window.location.origin + '/#/' + route;
  window.open(url, '_blank');
}
openDabitInNewTab(route: string): void {
  const url = window.location.origin + '/#/' + route;
  window.open(url, '_blank');
}
openCreditInNewTab(route: string): void {
  const url = window.location.origin + '/#/' + route;
  window.open(url, '_blank');
}

openJounralVoucherTab(route: string): void {
  const url = window.location.origin + '/#/' + route;
  window.open(url, '_blank');
}
  logout() {
   
    const userData = {
      userName: sessionStorage.getItem('UserName'),
      Password: sessionStorage.getItem('Password')
    };
   
    
  }

  // logout(){
  //   this.router.navigate(['/login'])

  // }


  addAccountDetail(data:any) {
    
   
  }
}
