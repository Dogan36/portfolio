import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgxTranslateModule } from '../translate/translate.module';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, NgxTranslateModule],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss'
})
export class FooterComponent {
  year = new Date().getFullYear();
}
