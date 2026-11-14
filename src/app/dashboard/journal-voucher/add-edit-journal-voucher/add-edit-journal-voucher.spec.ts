import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEditJournalVoucher } from './add-edit-journal-voucher';

describe('AddEditJournalVoucher', () => {
  let component: AddEditJournalVoucher;
  let fixture: ComponentFixture<AddEditJournalVoucher>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddEditJournalVoucher]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddEditJournalVoucher);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
