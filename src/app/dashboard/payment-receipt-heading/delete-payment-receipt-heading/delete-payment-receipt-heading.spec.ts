import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeletePaymentReceiptHeading } from './delete-payment-receipt-heading';

describe('DeletePaymentReceiptHeading', () => {
  let component: DeletePaymentReceiptHeading;
  let fixture: ComponentFixture<DeletePaymentReceiptHeading>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeletePaymentReceiptHeading]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeletePaymentReceiptHeading);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
