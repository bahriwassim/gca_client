import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, OnInit } from '@angular/core';
import { GsFolder } from '../../../../../core/models/folder';
import { FileService } from '../../../../../services/file.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from '../../../../../core/service/auth.service';
import { IUser } from '../../../../../core/models/user';
import { File } from '../../../../../core/models/file';
import { ToastrService } from 'ngx-toastr';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-transfert-folder',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './transfert-folder.component.html',
  styleUrls: ['./transfert-folder.component.css'],
})
export class TransfertFolderComponent implements OnInit {
  @Input() selectedFolder?: GsFolder;
  @Input() createdBy: any;
  @Input() file?: File;
  users : IUser[]   = [] ;
  selectedUser!: IUser;

  constructor(
    public activeModal: NgbActiveModal, 
    private _fileService: FileService, 
    private _userService: AuthService,
    private toastr: ToastrService,
    private translateService: TranslateService
  ) {}

  ngOnInit(): void {
    this._userService.getAllAdmins().subscribe({
      next: (value : any) => {
        // Exclude current user (createdBy) from the list
        this.users = value?.data?.filter((user:any) => user._id !== this.createdBy);
      },
      error: (err) => {
        console.log(err);
      }
    });
  }

  transfert() {
    if (!this.selectedUser) {
      this.toastr.error(this.translateService.instant('ERRORS.SELECT_ADMIN_REQUIRED'));
      return;
    }

    const record = {
      userId: this.selectedUser._id,
    };
    console.log(this.selectedFolder)

    if (this.file) {
      this._fileService.transfertFile({ ...record, fileId: this.file._id }).subscribe({
        next: (value) => {
          this.toastr.success(this.translateService.instant('DOCUMENTS.FILE_MANAGEMENT.TRANSFER_SUCCESS'), this.translateService.instant('SUCCESS.TITLE'));
          this.activeModal.close();  
        },
        error: (err) => {
          this.toastr.error(this.translateService.instant('DOCUMENTS.FILE_MANAGEMENT.ERROR_TRANSFER'), this.translateService.instant('ERRORS.TITLE'));
        }
      });
    } else if (this.selectedFolder && this.selectedFolder._id) {
      console.log("jksdfdsf dd ")
      this._fileService.transfertFolder({ ...record, folderId: this.selectedFolder._id }).subscribe({
        next: (value) => {
          this.toastr.success(this.translateService.instant('DOCUMENTS.FILE_MANAGEMENT.TRANSFER_SUCCESS'), this.translateService.instant('SUCCESS.TITLE'));
          this.activeModal.close();  
        },
        error: (err) => {
          this.toastr.error(this.translateService.instant('DOCUMENTS.FILE_MANAGEMENT.ERROR_TRANSFER'), this.translateService.instant('ERRORS.TITLE'));
        }
      });
    }
  }
}
