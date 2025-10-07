import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../core/service/auth.service';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LockComponent } from './lock-component/lock.component';
import { TranslateService, TranslateModule } from '@ngx-translate/core';
import { LanguageSelectorComponent } from '../../shared/components/language-selector/language-selector.component';

@Component({
  selector: 'app-user-layout',
  standalone: true,
  imports: [RouterModule, CommonModule, LockComponent, TranslateModule, LanguageSelectorComponent],
  templateUrl: './user-layout.component.html',
  styleUrl: './user-layout.component.scss'
})
export class UserLayoutComponent implements OnInit {
  isLocked = false;  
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
    
  }
  
  logout(){ 
    this._authService.logout()
  }
}
