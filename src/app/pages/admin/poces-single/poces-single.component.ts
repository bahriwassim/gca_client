import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../core/service/auth.service';
import { ProcesService } from '../../../services/proces.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-poces-single',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TranslateModule],
  templateUrl:'./poces-single.component.html',
  styleUrls: ['./poces-single.component.scss'],
})
export class PocesSingleComponent implements OnInit {
  currentUser: any;
  proces: any[] = [];
  filters: FormGroup;
  page: number = 1;
  limit: number = 2;
  totalProces: number = 0;
  totalItems: number = 0;
  filterApplied: boolean = false; 

  processTypes: string[] = ['ADMIN.PROCESSES.TYPE_PLAINTE', 'ADMIN.PROCESSES.TYPE_DIRECT', 'ADMIN.PROCESSES.TYPE_CHEQUE'];
  translatedProcessTypes: {key: string, value: string}[] = [];

  constructor(
    private _authService: AuthService,
    private _procesService: ProcesService,
    private fb: FormBuilder,
    private translate: TranslateService
  ) {
     this.filters = this.fb.group({
       folderNumber: [''],  
      username: [''],     
      lastname: [''],    
      nbreTribunal: [null], 
      type: ['']   
    });
  }

  ngOnInit(): void {
    this.currentUser = this._authService.getCurrentUser();
    this.loadAffaires();
    this.initializeProcessTypes();
  }

  initializeProcessTypes(): void {
    this.processTypes.forEach(key => {
      const translatedValue = this.translate.instant(key);
      this.translatedProcessTypes.push({
        key: key,
        value: translatedValue
      });
    });
  }

  loadAffaires() {
    const avocatId = this.currentUser._id;  
    const filterValues = this.filters.value;

     this._procesService.searchProces({
      ...filterValues,
      page: this.page,
      limit: this.limit
    }).subscribe(response => {
      this.proces = response.data;
      this.totalItems = response.totalItems || 0;
      this.totalProces = response.totalPages || 0;

       if (Object.values(this.filters.value).some(val => !!val)) {
        this.filterApplied = true; 
      }
    });
  }

  onPageChange(newPage: number) {
    if (newPage >= 1 && newPage <= this.getTotalPages()) {
      this.page = newPage;
      this.loadAffaires();
    }
  }

  onFilterChange() {
    this.page = 1; 
    this.loadAffaires();
  }

  getTotalPages(): number {
    return this.totalProces;
  }
  resetFilters() {
    this.filters.reset();
    this.filterApplied = false;  
    this.loadAffaires();  
  }
  
}
