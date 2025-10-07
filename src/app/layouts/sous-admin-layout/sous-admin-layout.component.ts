import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/service/auth.service';
import { TranslateService, TranslateModule } from '@ngx-translate/core';
import { LanguageSelectorComponent } from '../../shared/components/language-selector/language-selector.component';

@Component({
  selector: 'app-sous-admin-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    TranslateModule,
    LanguageSelectorComponent
  ],
  templateUrl:'./sous-admin-layout.component.html' ,
  styleUrl: './sous-admin-layout.component.scss',
 })
export class SousAdminLayoutComponent implements OnInit {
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

  ngOnInit(): void {}

  logout() {
    this._authService.logoutAdmin();
  }

  isCollapsed = false;

  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
  }
 }
