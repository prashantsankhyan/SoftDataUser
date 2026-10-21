import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteCreditNote } from './delete-credit-note';

describe('DeleteCreditNote', () => {
  let component: DeleteCreditNote;
  let fixture: ComponentFixture<DeleteCreditNote>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteCreditNote]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeleteCreditNote);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
