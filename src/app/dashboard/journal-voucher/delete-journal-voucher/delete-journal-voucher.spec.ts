import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteJournalVoucher } from './delete-journal-voucher';

describe('DeleteJournalVoucher', () => {
  let component: DeleteJournalVoucher;
  let fixture: ComponentFixture<DeleteJournalVoucher>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteJournalVoucher]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeleteJournalVoucher);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
