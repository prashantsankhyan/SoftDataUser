import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NormalLedger } from './normal-ledger';

describe('NormalLedger', () => {
  let component: NormalLedger;
  let fixture: ComponentFixture<NormalLedger>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NormalLedger]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NormalLedger);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
