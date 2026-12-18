import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LedgerFull } from './ledger-full';

describe('LedgerFull', () => {
  let component: LedgerFull;
  let fixture: ComponentFixture<LedgerFull>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LedgerFull]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LedgerFull);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
