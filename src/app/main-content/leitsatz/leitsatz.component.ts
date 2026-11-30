import { Component } from '@angular/core';
import { NgxTranslateModule } from '../../translate/translate.module';

@Component({
  selector: 'app-leitsatz',
  standalone: true,
  imports: [NgxTranslateModule],
  templateUrl: './leitsatz.component.html',
  styleUrl: './leitsatz.component.scss'
})
export class LeitsatzComponent {}
