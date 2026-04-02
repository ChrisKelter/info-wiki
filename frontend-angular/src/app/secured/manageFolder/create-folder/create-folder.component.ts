import {Component, Inject, OnInit} from '@angular/core';
import {AbstractControl, FormBuilder, FormGroup, ValidatorFn, Validators} from '@angular/forms';
import {CustomErrorStateMatcher} from '../../../global/customErrorStateMatcher';
import {Folder} from '../../../data/model/folder';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import {FolderService} from '../../../data/service/folder.service';

@Component({
  selector: 'app-create-folder',
  templateUrl: './create-folder.component.html',
  styleUrls: ['./create-folder.component.css']
})
export class CreateFolderComponent implements OnInit {
  formGroup: FormGroup;
  matcher = new CustomErrorStateMatcher();
  folders: Folder[];
  parent: Folder;

  constructor(private formBuilder: FormBuilder,
              private snackBar: MatSnackBar,
              private folderService: FolderService,
              @Inject(MAT_DIALOG_DATA) public data: any,
              private dialogRef: MatDialogRef<CreateFolderComponent>) {
    this.folders = Object.assign(new Array<Folder>(), data.folders);
    this.parent = data.parent;
    this.formGroup = this.formBuilder.group({
      name: [undefined, Validators.compose([Validators.required, this.folderNameValidator(this.folders)])]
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
    const newFolder = new Folder();
    newFolder.name = this.formGroup.get('name').value;
    newFolder.parent = this.parent;
    this.folderService.createFolder(newFolder).subscribe(data => {
      if (data) {
        this.snackBar.open('Neuen Ordner erfolgreich erstellt', '', {duration: 5000});
        this.dialogRef.close(data);
      } else {
        this.snackBar.open('Fehler beim Erstellen des Ordners', '', {duration: 5000});
        this.dialogRef.close();
      }
    });
  }


}
