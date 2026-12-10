import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEditPaymentReceiptHeading } from './add-edit-payment-receipt-heading';

describe('AddEditPaymentReceiptHeading', () => {
  let component: AddEditPaymentReceiptHeading;
  let fixture: ComponentFixture<AddEditPaymentReceiptHeading>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddEditPaymentReceiptHeading]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddEditPaymentReceiptHeading);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
