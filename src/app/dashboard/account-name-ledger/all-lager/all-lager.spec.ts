import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AllLager } from './all-lager';

describe('AllLager', () => {
  let component: AllLager;
  let fixture: ComponentFixture<AllLager>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AllLager]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AllLager);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
