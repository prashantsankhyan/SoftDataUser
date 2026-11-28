import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DebitNotePdf } from './debit-note-pdf';

describe('DebitNotePdf', () => {
  let component: DebitNotePdf;
  let fixture: ComponentFixture<DebitNotePdf>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DebitNotePdf]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DebitNotePdf);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
