import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '../translate/i18n';
import {Title} from "@angular/platform-browser";
@Component({
  selector: 'app-imprint',
  standalone: true,
  imports: [TranslatePipe, RouterLink],
  templateUrl: './imprint.component.html',
  styleUrl: './imprint.component.scss'
})
export class ImprintComponent {

  constructor(public router:Router, public titleService: Title){
    this.titleService.setTitle("Dogan Celik | Imprint");
  }
  
}
