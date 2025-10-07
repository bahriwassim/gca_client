import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminPanelComponent } from '../pages/admin/admin-panel/admin-panel.component';
import { HomePageComponent } from '../pages/sous-admin/home-page/home-page.component';
import { FolderManagementComponent } from '../pages/sous-admin/folder-management/folder-management.component';
import { CalendarComponent } from '../pages/sous-admin/calendar/calendar.component';
import { PocesSingleComponent } from '../pages/sous-admin/poces-single/poces-single.component';
import { RdvComponent } from '../pages/sous-admin/rdv/rdv.component';
import { intervenantsComponent } from '../pages/sous-admin/inventaires/inventaires.component';
import { HonorrairesComponent } from '../pages/admin/foldermanagement/modals/honorraires/honorraires.component';
import { GestionFichierComponent } from '../pages/admin/gestion_fichier/gestion_fichier.component';
import { audienceComponent } from '../pages/admin/audiance/audiance.component';
import { HonorraireComponent } from '../pages/admin/honorraire/honorraire.component';
import { CaisseComponent } from '../pages/admin/caisse/caisse.component';
import { CabinetComponent } from '../pages/admin/cabinet/cabinet.component';
import { CompteGuestComponent } from '../pages/admin/compte-guest/compte-guest.component';
import { AffairesSingleComponentComponent } from '../pages/admin/affaires-single-component/affaires-single-component.component';
import { ClientListComponent } from '../pages/admin/client-list/client-list.component';
import { GestionSignalsComponent } from '../pages/gestion-signals/gestion-signals.component';

const routes: Routes = [
  {
    path: 'home',
    component: HomePageComponent
  },
  {
    path: 'Dashboard',
    component: AdminPanelComponent
  },
  {
    path: 'calendar',
    component: CalendarComponent
  },
  {
    path: 'folder',
    component: FolderManagementComponent
  },
  {
    path: 'gestion-signals',
    component: GestionSignalsComponent
  },
  {
    path: 'rdvs',
    component: RdvComponent
  },
  {
    path: 'rdv',
    component: RdvComponent
  },
  {
    path: 'affaires',
    component: AffairesSingleComponentComponent
  },
  {
    path: 'intervenant',
    component: intervenantsComponent
  },
  {
    path: 'intervenants',
    component: intervenantsComponent
  },
  {
    path: 'compte-guest/:id',
    component: CompteGuestComponent
  },
  {
    path: 'proces',
    component: PocesSingleComponent
  },
  {
    path: 'poces',
    component: PocesSingleComponent
  },
  {
    path: 'audience/:id',
    component: audienceComponent
  },
  // Routes retirées pour les sous-admins :
  // - honoraires/honoraire (gestion des honoraires)
  // - caisse (gestion des dépenses)
  // - cabinet (gestion du cabinet)
  // - users (gestion des utilisateurs)
  {
    path: 'filemanager',
    component: GestionFichierComponent
  },
  {
    path: 'signal',
    component: GestionSignalsComponent
  },
  {
    path: 'disponibilities',
    component: CalendarComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SousAdminRoutingModule {}
