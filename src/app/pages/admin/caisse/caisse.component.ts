import { CommonModule } from '@angular/common';
import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { DepenseService } from '../../../services/depense.service';
import { AuthService } from '../../../core/service/auth.service';
import { ToastrService } from 'ngx-toastr';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-caisse',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './caisse.component.html',
  styleUrl: './caisse.component.scss'
})
export class CaisseComponent implements OnInit {
  @ViewChild('editModal') editModal!: TemplateRef<any>;  
  @ViewChild('editReceiptModal') editReceiptModal!: TemplateRef<any>;
  
  resources!: any[] 
  receipts!: any[] 
  newResource: any = { montant: 0, description: '', Date: new Date() };
  isEditing: boolean = false;
  resourceForm!: FormGroup;
  receiptForm!: FormGroup;
  selectedResourceId: string = '';
  selectedReceiptId: string = '';
  
  // Nouvelles propriétés pour les statistiques
  todayReceipts: number = 0;
  dailyStats: any = { receipts: 0, expenses: 0 };
  weeklyStats: any = { receipts: 0, expenses: 0 };
  monthlyStats: any = { receipts: 0, expenses: 0 };
  totalReceipts: number = 0;
  
 constructor(private depenseService :DepenseService , 
  private modalService: NgbModal ,
  private _authService : AuthService,     
  private toastr: ToastrService,
  private translate: TranslateService,
  private fb: FormBuilder,
 ){
  this.resourceForm = this.fb.group({
    montant: [0, [Validators.required]],
    description: ['', [Validators.required]],
    Date: [new Date().toISOString().substring(0, 10), [Validators.required]]
  });
  
  this.receiptForm = this.fb.group({
    montant: [0, [Validators.required]],
    description: ['', [Validators.required]],
    Date: [new Date().toISOString().substring(0, 10), [Validators.required]]
  });
 }
 total : number = 0
 currentUser: any
  ngOnInit(): void {
    this.currentUser = this._authService.getCurrentUser()  

    this.getTotalByAdmin()
    this.getAllRessources()
    this.getAllReceipts()
    this.getTotalReceipts()
    
    // Charger les statistiques
    this.getTodayReceipts()
    this.getDailyStats()
    this.getWeeklyStats()
    this.getMonthlyStats()
  }
  
  // Méthodes pour les recettes
  getAllReceipts() {
    this.depenseService.getAllReceipts(this.currentUser._id).subscribe({
      next: (value) => {
        if(!value) {
          this.receipts = []
        } else {
          this.receipts = value
        }
      },
      error: (err) => {
        console.log(err)
      }
    });
  }
  
  getTotalReceipts() {
    this.depenseService.getTotalReceipts(this.currentUser._id).subscribe({
      next: (value: any) => {
        if(value.total) {
          this.totalReceipts = value.total
        } else {
          this.totalReceipts = 0
        }
      },
      error: (err) => { 
        console.log(err)
      }
    });
  }
  
  addReceipt() {
    if (this.receiptForm.valid) {
      this.depenseService.createReceipt(
        this.currentUser._id,
        this.receiptForm.value.montant,
        this.receiptForm.value.description,
        this.receiptForm.value.Date
      ).subscribe({
        next: (value) => {
          this.receipts.push({
            montant: this.receiptForm.value.montant,
            description: this.receiptForm.value.description,
            Date: this.receiptForm.value.Date,
            _id: value._id  
          });
          this.getTotalReceipts();
          this.getAllReceipts();
          
          // Mettre à jour les statistiques après ajout d'une recette
          this.getTodayReceipts();
          this.getDailyStats();
          this.getWeeklyStats();
          this.getMonthlyStats();
          
          this.toastr.success(this.translate.instant("SUCCESS.RECEIPTS.CREATED"), this.translate.instant("SUCCESS.TITLE"));
        },
        error: (err) => {
          console.log(err, "err");
        }
      });

      // Reset the form after submission
      this.receiptForm.reset({
        montant: 0,
        description: '',
        Date: new Date().toISOString().substring(0, 10)
      });
    } else {
      this.toastr.error(this.translate.instant("ERRORS.REQUIRED"), this.translate.instant("ERRORS.TITLE"));
    }
  }
  
  editReceiptItem(receipt: any) {
    this.receiptForm.patchValue({
      montant: receipt.montant,
      description: receipt.description,
      Date: new Date(receipt.Date).toISOString().substring(0, 10)
    });
    this.selectedReceiptId = receipt._id;
    this.modalService.open(this.editReceiptModal);
  }
  
  updateReceiptItem() {
    if (this.receiptForm.valid) {
      this.depenseService.updateReceipt(
        this.currentUser._id, 
        this.selectedReceiptId,
        this.receiptForm.value.montant,
        this.receiptForm.value.description,
        this.receiptForm.value.Date
      ).subscribe({
        next: () => {
          this.getAllReceipts();
          
          // Mettre à jour les statistiques après modification
          this.getTodayReceipts();
          this.getDailyStats();
          this.getWeeklyStats();
          this.getMonthlyStats();
          this.getTotalReceipts();
          
          this.toastr.success(this.translate.instant("SUCCESS.RECEIPTS.UPDATED"), this.translate.instant("SUCCESS.TITLE"));
          this.modalService.dismissAll();
        },
        error: (err) => {
          console.log(err);
          this.toastr.error(this.translate.instant("ERRORS.SERVER_ERROR"), this.translate.instant("ERRORS.TITLE"));
        }
      });
    }
  }
  
  deleteReceipt(receipt: any) {
    const index = this.receipts.indexOf(receipt);
    if (index > -1) {
      this.depenseService.removeReceipt(this.currentUser._id, receipt._id).subscribe({
        next: (value) => {
          this.receipts.splice(index, 1);
          this.getTotalReceipts();
          
          // Mettre à jour les statistiques après suppression
          this.getTodayReceipts();
          this.getDailyStats();
          this.getWeeklyStats();
          this.getMonthlyStats();
          
          this.toastr.success(this.translate.instant("SUCCESS.RECEIPTS.DELETED"), this.translate.instant("SUCCESS.TITLE"));
        },
        error: (err) => {
          console.log(err);
        }
      });
    } else {
      this.toastr.error(this.translate.instant("ERRORS.SERVER_ERROR"), this.translate.instant("ERRORS.TITLE"));
    }
  }

  // Nouvelles méthodes pour récupérer les statistiques
  getTodayReceipts() {
    this.depenseService.getTodayReceipts(this.currentUser._id).subscribe({
      next: (data) => {
        this.todayReceipts = data.total || 0;
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  getDailyStats() {
    this.depenseService.getDailyStats(this.currentUser._id).subscribe({
      next: (data) => {
        this.dailyStats = data || { receipts: 0, expenses: 0 };
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  getWeeklyStats() {
    this.depenseService.getWeeklyStats(this.currentUser._id).subscribe({
      next: (data) => {
        this.weeklyStats = data || { receipts: 0, expenses: 0 };
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  getMonthlyStats() {
    this.depenseService.getMonthlyStats(this.currentUser._id).subscribe({
      next: (data) => {
        this.monthlyStats = data || { receipts: 0, expenses: 0 };
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  getAllRessources(){
    this.depenseService.getAllResources(this.currentUser._id).subscribe({
      next:(value)=>{

        if(!value){
         this.resources = []
        }else{
         this.resources = value
        }
      },error:(err)=>{
       console.log(err)
      }
   })
  }

  getTotalByAdmin(){
    this.depenseService.getTotalByAdmin(this.currentUser._id).subscribe({
      next:(value:any)=>{
        if(value.total){
          this.total = value.total
        }else{
          this.total =  0
        }
      },error:(err)=>{ 
        console.log(err)
      }
    })
  }
  addResource() {
    if (this.resourceForm.valid) {
        this.depenseService.createResource(
            this.currentUser._id,
            this.resourceForm.value.montant,
            this.resourceForm.value.description,
            this.resourceForm.value.Date
        ).subscribe({
            next: (value) => {
                 this.resources.push({
                    montant: this.resourceForm.value.montant,
                    description: this.resourceForm.value.description,
                    Date: this.resourceForm.value.Date,
                    _id: value._id  
                });
                this.getTotalByAdmin();  
                this.getAllRessources()
                
                // Mettre à jour les statistiques après ajout d'une ressource
                this.getTodayReceipts();
                this.getDailyStats();
                this.getWeeklyStats();
                this.getMonthlyStats();
                
                this.toastr.success(this.translate.instant("SUCCESS.EXPENSES.CREATED"), this.translate.instant("SUCCESS.TITLE"));
            },
            error: (err) => {
                console.log(err, "err");
            }
        });

        // Reset the form after submission
        this.resourceForm.reset({
            montant: 0,
            description: '',
            Date: new Date().toISOString().substring(0, 10)
        });
    } else {
        this.toastr.error(this.translate.instant("ERRORS.REQUIRED"), this.translate.instant("ERRORS.TITLE"));
    }
}

  edit() {
    this.depenseService.getDepenseStatus(this.currentUser._id).subscribe({
      next: (value) => {
        if (value.hasDepense) {
          this.depenseService.updateTotal(value.depenseId, this.total).subscribe({
            next: (value) => {
              this.total = value.total;
              this.isEditing = false;
              
              // Mettre à jour les statistiques après modification
              this.getTodayReceipts();
              this.getDailyStats();
              this.getWeeklyStats();
              this.getMonthlyStats();
              
              this.toastr.success(this.translate.instant("SUCCESS.EXPENSES.TOTAL_UPDATED"), this.translate.instant("SUCCESS.TITLE"));
            },
            error: (err) => {
              console.error(err);
              this.toastr.error(this.translate.instant("ERRORS.SERVER_ERROR"), this.translate.instant("ERRORS.TITLE"));
            }
          });
        } else {
          this.depenseService.createDepense(this.currentUser._id).subscribe({
            next: (value) => {
              this.isEditing = false;
              this.toastr.success(this.translate.instant("SUCCESS.EXPENSES.CREATED"), this.translate.instant("SUCCESS.TITLE"));
            },
            error: (err) => {
              console.error(err);
              this.toastr.error(this.translate.instant("ERRORS.SERVER_ERROR"), this.translate.instant("ERRORS.TITLE"));
            }
          });
        }
      },
      error: (err) => {
        console.error(err);
        this.toastr.error(this.translate.instant("ERRORS.SERVER_ERROR"), this.translate.instant("ERRORS.TITLE"));
      }
    });
  }
 
  updateTotal() {
      // Logic for when the total is edited, if needed
      // For example, you could validate or format the input
  }
  editResource(resource: any) {
    this.resourceForm.patchValue({
      montant: resource.montant,
      description: resource.description,
      Date: new Date(resource.Date).toISOString().substring(0, 10)
    });
    this.selectedResourceId = resource._id;
    this.isEditing = true; // Set editing mode
    this.modalService.open(this.editModal); // Open the modal
  }
 
deleteResource(resource: any) {
  const index = this.resources.indexOf(resource);
  if (index > -1) {
      this.depenseService.removeResource(this.currentUser._id, resource._id).subscribe({
          next: (value) => {
              this.resources.splice(index, 1);
              this.total -= resource.montant; 
              this.getTotalByAdmin();
              
              // Mettre à jour les statistiques après suppression
              this.getTodayReceipts();
              this.getDailyStats();
              this.getWeeklyStats();
              this.getMonthlyStats();
              
              this.toastr.success(this.translate.instant("SUCCESS.EXPENSES.DELETED"), this.translate.instant("SUCCESS.TITLE"));
          },
          error: (err) => {
              console.log(err);
          }
      });
  } else {
      this.toastr.error(this.translate.instant("ERRORS.SERVER_ERROR"), this.translate.instant("ERRORS.TITLE"));
  }
}
updateResource() {
  if (this.resourceForm.valid) {
    this.depenseService.updateResource(
      this.currentUser._id, 
      this.selectedResourceId,
      this.resourceForm.value.montant,
      this.resourceForm.value.description,
      this.resourceForm.value.Date
    ).subscribe({
      next: () => {
        this.getAllRessources(); // Refresh resources list
        
        // Mettre à jour les statistiques après modification
        this.getTodayReceipts();
        this.getDailyStats();
        this.getWeeklyStats();
        this.getMonthlyStats();
        
        this.toastr.success(this.translate.instant("SUCCESS.EXPENSES.UPDATED"), this.translate.instant("SUCCESS.TITLE"));
        this.modalService.dismissAll(); // Close modal
      },
      error: (err) => {
        console.log(err);
        this.toastr.error(this.translate.instant("ERRORS.SERVER_ERROR"), this.translate.instant("ERRORS.TITLE"));
      }
    });
  }
}
}
