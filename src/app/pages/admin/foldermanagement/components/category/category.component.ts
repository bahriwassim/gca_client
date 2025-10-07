import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, OnInit, OnChanges, SimpleChanges  } from '@angular/core';
import { AffairesComponent } from '../affaires/affaires.component';
import { ProcesComponent } from '../proces/proces.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-category',
  standalone: true,
  imports: [CommonModule, AffairesComponent, ProcesComponent, TranslateModule],
  templateUrl: './categry.component.html',
  styleUrls: ['./category.component.css'],  
 })
export class CategoryComponent implements OnInit, OnChanges {
  @Output() folderSelected = new EventEmitter<string>();
  @Input() selectedClient : any ;
  @Input() Folder : any ; 
  @Input() selectedAffaires : any ;
  @Input() autoOpenAffaires : string = '';
  selectedFolder: 'affaires' | 'procesCheques' | null = null;

  ngOnInit() {
    // Auto-open affaires if specified
    if (this.autoOpenAffaires === 'affaires') {
      this.selectFolder('affaires');
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    // Handle changes to autoOpenAffaires input
    if (changes['autoOpenAffaires'] && changes['autoOpenAffaires'].currentValue === 'affaires') {
      this.selectFolder('affaires');
    }
  }

  selectFolder(folder: 'affaires' | 'procesCheques') {
    this.selectedFolder = folder;
    this.folderSelected.emit(folder);  
  }

   deselectFolder() {
    this.selectedFolder = null;
  }
}
