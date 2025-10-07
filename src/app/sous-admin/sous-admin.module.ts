import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { TranslateModule } from '@ngx-translate/core';

import { SousAdminRoutingModule } from './sous-admin-routing.module';

// Import des composants admin existants
import { AdminPanelComponent } from '../pages/admin/admin-panel/admin-panel.component';
import { CalendarComponent } from '../pages/admin/calendar/calendar.component';
import { FoldermanagementComponent } from '../pages/admin/foldermanagement/foldermanagement.component';
import { RdvComponent } from '../pages/admin/rdv/rdv.component';
import { audienceComponent } from '../pages/admin/audiance/audiance.component';
import { HonorraireComponent } from '../pages/admin/honorraire/honorraire.component';
import { CaisseComponent } from '../pages/admin/caisse/caisse.component';
import { intervenantsComponent } from '../pages/admin/inventaires/inventaires.component';
import { CabinetComponent } from '../pages/admin/cabinet/cabinet.component';
import { CompteGuestComponent } from '../pages/admin/compte-guest/compte-guest.component';
import { AffairesSingleComponentComponent } from '../pages/admin/affaires-single-component/affaires-single-component.component';
import { PocesSingleComponent } from '../pages/admin/poces-single/poces-single.component';
import { ClientListComponent } from '../pages/admin/client-list/client-list.component';
import { GestionFichierComponent } from '../pages/admin/gestion_fichier/gestion_fichier.component';
import { GestionSignalsComponent } from '../pages/gestion-signals/gestion-signals.component';

// Import des composants sous-admin
import { HomePageComponent } from '../pages/sous-admin/home-page/home-page.component';
import { FolderManagementComponent } from '../pages/sous-admin/folder-management/folder-management.component';

// Import des composants partagés
import { SharedModule } from '../shared/shared.module';

@NgModule({
  declarations: [
    // Composants partagés non-standalone uniquement
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    TranslateModule,
    SousAdminRoutingModule,
    SharedModule,
    // Composants admin standalone
    AdminPanelComponent,
    CalendarComponent,
    FoldermanagementComponent,
    RdvComponent,
    audienceComponent,
    HonorraireComponent,
    CaisseComponent,
    intervenantsComponent,
    CabinetComponent,
    CompteGuestComponent,
    AffairesSingleComponentComponent,
    PocesSingleComponent,
    ClientListComponent,
    GestionFichierComponent,
    GestionSignalsComponent,
    // Composants sous-admin standalone
    HomePageComponent,
    FolderManagementComponent
  ]
})
export class SousAdminModule { }
