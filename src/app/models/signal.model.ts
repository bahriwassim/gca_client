export interface Signal {
  _id: string;
  type: string;
  message: string;
  dateSignal: string;
  isRead: boolean;
  dossierNumber: string;
  daysRemaining: number;
  title?: string;
  courtRegistrationNumber?: string;
  processType?: string;
} 