import { Component } from '@angular/core';
import { TranslatePipe } from '../../translate/i18n';

@Component({
  selector: 'app-werdegang',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './werdegang.component.html',
  styleUrl: './werdegang.component.scss'
})
export class WerdegangComponent {
  minntItems = [1, 2, 3, 4, 5];
}
