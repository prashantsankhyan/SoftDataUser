import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentReceiptHeading } from './payment-receipt-heading';

describe('PaymentReceiptHeading', () => {
  let component: PaymentReceiptHeading;
  let fixture: ComponentFixture<PaymentReceiptHeading>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentReceiptHeading]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentReceiptHeading);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
