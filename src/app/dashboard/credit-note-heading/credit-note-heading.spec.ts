import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreditNoteHeading } from './credit-note-heading';

describe('CreditNoteHeading', () => {
  let component: CreditNoteHeading;
  let fixture: ComponentFixture<CreditNoteHeading>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreditNoteHeading]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreditNoteHeading);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
