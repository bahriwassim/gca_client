import { Component, OnInit, ViewChild, TemplateRef } from '@angular/core';
import { CommonModule, registerLocaleData } from '@angular/common';
import { DepenseService } from '../../../services/depense.service';
import { AudianceService } from '../../../services/audiance.service';
import { DossiersService } from '../../../services/dossiers.service';
import { AuthService } from '../../../core/service/auth.service';
import { CalendarEvent, CalendarModule, CalendarView, DateAdapter } from 'angular-calendar';
import { Subject } from 'rxjs';
import { endOfDay, startOfDay } from 'date-fns';
import { SignalService } from '../../../services/signal.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { EmailsService } from '../../../services/emails.service';
import { FormsModule } from '@angular/forms';
import { DelaiComponent } from '../../../shared/components/delai/delai.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { intervenantService } from '../../../services/inventaire.service';
import { CreditService } from '../../../services/credit.service';
import localeFr from '@angular/common/locales/fr';  
import localeAr from '@angular/common/locales/ar';
import { ToastrService } from 'ngx-toastr';

registerLocaleData(localeFr);
registerLocaleData(localeAr);

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [CommonModule, CalendarModule, FormsModule, DelaiComponent, TranslateModule],
  templateUrl: './admin-panel.component.html',
  styleUrls: ['./admin-panel.component.scss']
})
export class AdminPanelComponent implements OnInit {
  // Propriétés du composant
  currentUser: any;
  folder: any;
  signals: any[] = [];
  depense: number = 0;
  locale: string = 'fr';
  emails: any[] = [];
  delais: any[] = [];
  view: CalendarView = CalendarView.Month;
  viewDate: Date = new Date();
  audianceEvents: CalendarEvent[] = [];
  refresh: Subject<any> = new Subject();
  selectedEvent: any;
  emailSubject: string = '';
  emailBody: string = '';
  teamMembersCount: number = 0;
  dailyRevenue: number = 0; // Nouvelle propriété pour les revenus quotidiens
  totalExpenses: number = 0; // Nouvelle propriété pour les dépenses totales
  emailTo: string = '';
  @ViewChild('emailModal') emailModalRef!: TemplateRef<any>;

  constructor(
    private _authService: AuthService,
    private depenseService: DepenseService,
    private folderService: DossiersService,
    private audianceService: AudianceService,
    private signalService: SignalService,
    private modalService: NgbModal,
    private _emailService: EmailsService,
    private _intervenantService: intervenantService,
    private _creditService: CreditService,
    private translate: TranslateService,
    private toastr: ToastrService
  ) {
    // Set locale based on current language
    this.locale = this.translate.currentLang;
    
    // Subscribe to language changes
    this.translate.onLangChange.subscribe(event => {
      this.locale = event.lang;
      
      if (event.lang === 'ar') {
        // Set custom day names for Arabic
        const dateAdapter = Object.getPrototypeOf(this.viewDate);
        if (dateAdapter && dateAdapter.getMonthViewDayNames) {
          const originalGetMonthViewDayNames = dateAdapter.getMonthViewDayNames;
          dateAdapter.getMonthViewDayNames = () => {
            if (this.locale === 'ar') {
              return [
                'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'
              ];
            }
            return originalGetMonthViewDayNames.apply(this);
          };
        }
      }
      
      this.refresh.next(null);
    });
  }

  ngOnInit(): void {
    this.initializeData();
  }

  private initializeData(): void {
    this.currentUser = this._authService.getCurrentUser();
    this.loadSignals();
    this.getFolder();
    this.getDepense();
    this.getAudiances();
    this.getEmails();
    this.getTeamMembersCount();
    this.getDailyRevenue();
    this.getTotalExpenses();
  }

  // Get team members count
  private getTeamMembersCount(): void {
    this._authService.getAllAdmins().subscribe({
      next: (response: any) => {
        // Check if response is array or has a data property
        if (Array.isArray(response)) {
          this.teamMembersCount = response.length;
        } else if (response && response.data && Array.isArray(response.data)) {
          this.teamMembersCount = response.data.length;
        } else {
          this.teamMembersCount = 0;
          console.error('Unexpected response format for team members:', response);
        }
      },
      error: (err) => console.error('Error loading team members count:', err)
    });
  }

  // Get daily revenue from honoraires and caisse
  private getDailyRevenue(): void {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0]; // Format YYYY-MM-DD
    
    // Calculer les revenus des honoraires du jour
    this._creditService.getCreditByAvocat(this.currentUser._id).subscribe({
      next: (credits: any) => {
        let honorairesRevenue = 0;
        
        if (Array.isArray(credits)) {
          credits.forEach(credit => {
            if (credit.payedCredit && Array.isArray(credit.payedCredit)) {
              credit.payedCredit.forEach((payment: any) => {
                const paymentDate = new Date(payment.date).toISOString().split('T')[0];
                if (paymentDate === todayStr) {
                  honorairesRevenue += Number(payment.part) || 0;
                }
              });
            }
          });
        }
        
        // Calculer les revenus de la caisse du jour
        this.depenseService.getTodayReceipts(this.currentUser._id).subscribe({
          next: (receipts: any) => {
            let caisseRevenue = 0;
            
            if (Array.isArray(receipts)) {
              receipts.forEach(receipt => {
                const receiptDate = new Date(receipt.date).toISOString().split('T')[0];
                if (receiptDate === todayStr) {
                  caisseRevenue += Number(receipt.montant) || 0;
                }
              });
            }
            
            // Total des revenus quotidiens
            this.dailyRevenue = honorairesRevenue + caisseRevenue;
            console.log('Daily revenue calculated:', this.dailyRevenue);
          },
          error: (err) => {
            console.error('Error loading caisse receipts:', err);
            this.dailyRevenue = honorairesRevenue; // Utiliser seulement les honoraires
          }
        });
      },
      error: (err) => {
        console.error('Error loading credits for daily revenue:', err);
        this.dailyRevenue = 0;
      }
    });
  }

  // Get total expenses
  private getTotalExpenses(): void {
    this.depenseService.getTotalByAdmin(this.currentUser._id).subscribe({
      next: (response: any) => {
        if (response && typeof response.total === 'number') {
          this.totalExpenses = response.total;
        } else if (response && typeof response === 'number') {
          this.totalExpenses = response;
        } else {
          this.totalExpenses = 0;
        }
        console.log('Total expenses loaded:', this.totalExpenses);
      },
      error: (err) => {
        console.error('Error loading total expenses:', err);
        this.totalExpenses = 0;
      }
    });
  }

  // Get experts count - removed as we're now showing total expenses instead

  // Gestion des signaux
  private loadSignals(): void {
    this.signalService.getAllSignals().subscribe({
      next: (data) => {
        this.signals = data.map(signal => {
          const formattedDate = new Date(signal.dateSignal).toLocaleDateString();
          
          // Traiter les messages codés (ex: "PUBLICATION_DEADLINE:01/01/2023")
          let message = signal.message;
          if (message && message.includes(':')) {
            const parts = message.split(':');
            if (parts.length === 2) {
              const key = parts[0];
              const date = parts[1];
              
              // Vérifier d'abord dans NOTIFICATIONS puis dans SIGNALS si la clé existe
              if (this.translate.instant(`NOTIFICATIONS.${key}`)) {
                message = this.translate.instant(`NOTIFICATIONS.${key}`, { date: date });
              } else if (this.translate.instant(`SIGNALS.${key}`)) {
                message = this.translate.instant(`SIGNALS.${key}`, { date: date });
              }
            }
          }
          
          // Si le type contient "APPEAL" ou "APPEL", utiliser la clé CONVOCATION_APPEAL
          let signalType = signal.type;
          if (signalType && (signalType.toUpperCase().includes('APPEAL') || signalType.toUpperCase().includes('APPEL'))) {
            signalType = 'CONVOCATION_APPEAL';
          }
          
          return {
            ...signal,
            _id: signal._id,
            title: signal.title || signalType,
            message: message,
            dateSignal: formattedDate,
            isRead: !!signal.isRead,
            dossierNumber: signal.dossierNumber || 'N/A',
            daysRemaining: signal.daysRemaining || 0,
            type: signalType
          };
        });
      },
      error: (err) => console.error('Erreur chargement signals:', err)
    });
  }

  markAsRead(id: string): void {
    if (!id) return;

    this.signalService.markSignalAsRead(id).subscribe({
      next: () => {
        this.signals = this.signals.map(sig => 
          sig._id === id ? { ...sig, isRead: true } : sig
        );
      },
      error: (err) => console.error('Erreur marquage lu:', err)
    });
  }

  deleteSignal(id: string): void {
    if (!id) return;

    this.signalService.deleteSignal(id).subscribe({
      next: () => {
        this.signals = this.signals.filter(sig => sig._id !== id);
      },
      error: (err) => console.error('Erreur suppression:', err)
    });
  }

  // Méthodes existantes
  getEmails() {
    this._emailService.getEmailsByAvocat(this.currentUser._id).subscribe({
      next: (value) => this.emails = value,
      error: (err) => console.log(err)
    });
  }

  getFolder() {
    this.folderService.getFolderByAdminId(this.currentUser._id).subscribe({
      next: (value: any) => {
        // Make sure we're getting a number, not an object
        if (value && typeof value.totalItems === 'number') {
          this.folder = value.totalItems;
        } else if (value && typeof value === 'object') {
          // Log the object for debugging
          console.log('Folder response:', value);
          // Try to extract a number if possible
          this.folder = 0;
        } else {
          this.folder = 0;
        }
      },
      error: (err) => console.log(err)
    });
  }

  onActionChange(event: any, item: any) {
    const action = event.target.value;
    if (action === 'delete') {
      this.deleteEmail(item);
    } else if (action === 'send') {
      this.openEmailModal(item.email);
    }
    event.target.value = '';
  }

  deleteEmail(item: any) {
    if (confirm(this.translate.instant('ADMIN.DASHBOARD.CONFIRM_DELETE'))) {
      this._emailService.deleteEmail(item._id).subscribe({
        next: () => {
          this.emails = this.emails.filter(e => e._id !== item._id);
          this.toastr.success(this.translate.instant('ADMIN.DASHBOARD.DELETE_SUCCESS'));
        },
        error: () => {
          this.toastr.error(this.translate.instant('ADMIN.DASHBOARD.DELETE_ERROR'));
        }
      });
    }
  }

  openEmailModal(email: string) {
    this.emailTo = email;
    this.emailSubject = '';
    this.emailBody = '';
    this.modalService.open(this.emailModalRef, { ariaLabelledBy: 'modal-basic-title' });
  }

  submitEmail() {
    if (!this.emailTo || !this.emailSubject || !this.emailBody) return;
    this._emailService.sendReminderEmail({
      to: this.emailTo,
      subject: this.emailSubject,
      body: this.emailBody
    }).subscribe({
      next: () => {
        this.toastr.success(this.translate.instant('ADMIN.DASHBOARD.EMAIL_SENT_SUCCESS'));
        this.modalService.dismissAll();
      },
      error: () => {
        this.toastr.error(this.translate.instant('ADMIN.DASHBOARD.EMAIL_SENT_ERROR'));
      }
    });
  }

  getDepense() {
    this.depenseService.getTotalByAdmin(this.currentUser._id).subscribe({ 
      next: (value) => this.depense = value.total || 0,
      error: (err) => console.log(err)
    });
  }

  getAudiances() {
    this.audianceService.getAllByAdmin(this.currentUser._id).subscribe({
      next: (audiances) => {
        this.audianceEvents = audiances.map((audiance: any) => ({
          start: startOfDay(new Date(audiance.dateAudiance)),
          end: endOfDay(new Date(audiance.dateAudiance)),
          title: audiance.description,
          color: { primary: '#1e90ff', secondary: '#D1E8FF' },
          meta: audiance
        }));
        this.refresh.next(true);
      },
      error: (err) => console.log(err)
    });
  }

  eventClicked({ event }: { event: CalendarEvent }, content: any): void {
    this.selectedEvent = event.meta;
    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title' });
  }
}