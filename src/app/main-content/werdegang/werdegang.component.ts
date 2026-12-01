import { Component } from '@angular/core';
import { NgxTranslateModule } from '../../translate/translate.module';

@Component({
  selector: 'app-werdegang',
  standalone: true,
  imports: [NgxTranslateModule],
  templateUrl: './werdegang.component.html',
  styleUrl: './werdegang.component.scss'
})
export class WerdegangComponent {
  minntItems = [1, 2, 3, 4, 5];
  skills = ['Project', 'Method', 'Frontend', 'Backend', 'Ops', 'Also'];
}
