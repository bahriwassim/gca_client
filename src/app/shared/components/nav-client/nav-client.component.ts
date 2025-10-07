import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/service/auth.service';
import { IUser } from '../../../core/models/user';
import { CommonModule } from '@angular/common';
import { TranslateService, TranslateModule } from '@ngx-translate/core';
import { LanguageSelectorComponent } from '../language-selector/language-selector.component';

@Component({
  selector: 'nav-client',
  standalone: true,
  imports: [RouterModule, CommonModule, LanguageSelectorComponent, TranslateModule],
  templateUrl: './nav-client.component.html',
  styleUrls: ['./nav-client.component.scss']
})
export class NavClientComponent implements OnInit {
  currentUser!: IUser | null;

  constructor(
    private _authService: AuthService,
    private translate: TranslateService
  ) {
    this.translate.setDefaultLang('fr');
    const savedLang = localStorage.getItem('language') || 'fr';
    this.translate.use(savedLang);
    document.documentElement.lang = savedLang;
    document.documentElement.dir = savedLang === 'ar' ? 'rtl' : 'ltr';
  }

  ngOnInit(): void {
    this._authService.current.subscribe((res) => {
      console.log(res, 'res');
      this.currentUser = res; 
    });
  }

  logout(){ 
    this._authService.logout();
  }
}
