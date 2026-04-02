import {Component, Inject, OnInit} from '@angular/core';
import {Folder} from '../../../data/model/folder';
import {AbstractControl, FormBuilder, FormGroup, ValidatorFn, Validators} from '@angular/forms';
import {CustomErrorStateMatcher} from '../../../global/customErrorStateMatcher';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import {FolderService} from '../../../data/service/folder.service';

@Component({
  selector: 'app-rename-folder',
  templateUrl: './rename-folder.component.html',
  styleUrls: ['./rename-folder.component.css']
})
export class RenameFolderComponent implements OnInit {
  formGroup: FormGroup;
  matcher = new CustomErrorStateMatcher();
  folders: Folder[];
  folder: Folder;

  constructor(private formBuilder: FormBuilder,
              private snackBar: MatSnackBar,
              private folderService: FolderService,
              @Inject(MAT_DIALOG_DATA) public data: any,
              private dialogRef: MatDialogRef<RenameFolderComponent>) {
    this.folders = Object.assign(new Array<Folder>(), data.folders);
    this.folder = data.folder;
    this.formGroup = this.formBuilder.group({
      name: [this.folder.name, Validators.compose([Validators.required, this.folderNameValidator(this.folders)])]
    });
  }

  ngOnInit() {
  }

  folderNameValidator(allFolders: Folder[]): ValidatorFn {
    return (control: AbstractControl) => {
      const name = control.value;
      const condition = allFolders.findIndex(n => n.name === name) >= 0;
      return condition ? {nameExists: true} : null;
    };
  }

  close() {
    this.dialogRef.close();
  }

  save() {
    this.formGroup.disable();
    this.folder.name = this.formGroup.get('name').value;
    this.folderService.updateFolder(this.folder).subscribe(data => {
      if (data) {
        this.snackBar.open('Ordner erfolgreich umbenannt', '', {duration: 5000});
        this.dialogRef.close(data);
      } else {
        this.snackBar.open('Fehler beim Umbennen des Ordners', '', {duration: 5000});
        this.dialogRef.close();
      }
    });
  }

}
