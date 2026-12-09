import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { LanguagesService } from '../languages.service';

import { ImprintComponent } from './imprint.component';

describe('ImprintComponent', () => {
  let component: ImprintComponent;
  let fixture: ComponentFixture<ImprintComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImprintComponent],
      providers: [provideRouter([])],
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ImprintComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('sets its own title and description in the active language', () => {
    const title = TestBed.inject(Title);
    const description = () => TestBed.inject(Meta).getTag('name="description"')?.content;
    expect(title.getTitle()).toBe('Impressum | Doğan Çelik');
    expect(description()).toBe('Impressum von Doğan Çelik, München: Anschrift und Kontakt.');
    TestBed.inject(LanguagesService).changeSiteLanguage();
    TestBed.tick();
    expect(title.getTitle()).toBe('Imprint | Doğan Çelik');
    expect(description()).toBe('Imprint of Doğan Çelik, Munich: address and contact.');
  });
});
