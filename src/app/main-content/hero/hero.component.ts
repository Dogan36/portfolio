import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgxTranslateModule } from '../../translate/translate.module';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [RouterLink, NgxTranslateModule],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss'
})
export class HeroComponent {}
