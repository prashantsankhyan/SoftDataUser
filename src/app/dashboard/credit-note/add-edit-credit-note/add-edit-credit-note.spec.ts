import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEditCreditNote } from './add-edit-credit-note';

describe('AddEditCreditNote', () => {
  let component: AddEditCreditNote;
  let fixture: ComponentFixture<AddEditCreditNote>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddEditCreditNote]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddEditCreditNote);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
