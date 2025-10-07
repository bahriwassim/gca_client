import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserRoutingModule } from './user-routing.module';
import { MesAffairesComponent } from '../pages/client/mes-affaires/mes-affaires.component';
import { MesRendezVousComponent } from '../pages/client/mes-rendez-vous/mes-rendez-vous.component';
import { MeshonorraireComponent } from '../pages/client/meshonorraire/meshonorraire.component';
import { ParametreComponent } from '../pages/client/parametre/parametre.component';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    UserRoutingModule,
    // Import des composants standalone
    MesAffairesComponent,
    MesRendezVousComponent,
    MeshonorraireComponent,
    ParametreComponent
  ]
})
export class UserModule { }
