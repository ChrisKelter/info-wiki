import {Component, Inject, OnInit} from '@angular/core';
import {AbstractControl, FormBuilder, FormGroup, ValidatorFn, Validators} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import {CustomErrorStateMatcher} from '../../../global/customErrorStateMatcher';
import {FileModel} from '../../../data/model/fileModel';
import {FileService} from '../../../data/service/file.service';

@Component({
  selector: 'app-rename-file',
  templateUrl: './rename-file.component.html',
  styleUrls: ['./rename-file.component.css']
})
export class RenameFileComponent implements OnInit {
  formGroup: FormGroup;
  matcher = new CustomErrorStateMatcher();
  files: FileModel[];
  file: FileModel;
  name: string;
  ext: string;

  constructor(private formBuilder: FormBuilder,
              private snackBar: MatSnackBar,
              private fileService: FileService,
              @Inject(MAT_DIALOG_DATA) public data: any,
              private dialogRef: MatDialogRef<RenameFileComponent>) {
    this.loadData();
    this.formGroup = this.formBuilder.group({
      name: [this.name, Validators.compose([Validators.required, this.folderNameValidator(this.files, this.ext)])]
    });
  }

  ngOnInit() {
  }

  loadData() {
    this.files = Object.assign(new Array<FileModel>(), this.data.files);
    this.file = this.data.file;
    this.ext = this.determineExt(this.file.name);
    this.name = this.determineNameWithoutExt(this.file.name);
  }

  determineExt(fileName: string) {
    return fileName.substr(fileName.lastIndexOf('.') + 1);
  }

  determineNameWithoutExt(fileName: string) {
    return fileName.split('.').slice(0, -1).join('.');
  }

  folderNameValidator(allFiles: FileModel[], ext: string): ValidatorFn {
    return (control: AbstractControl) => {
      const name = control.value + '.' + ext;
      const condition = allFiles.findIndex(n => n.name === name) >= 0;
      return condition ? {nameExists: true} : null;
    };
  }

  close() {
    this.dialogRef.close();
  }

  private createFileName(name: string) {
    return name + '.' + this.ext;
  }

  save() {
    this.formGroup.disable();
    this.file.name = this.createFileName(this.formGroup.get('name').value);
    this.fileService.updateFile(this.file).subscribe(data => {
      if (data) {
        this.snackBar.open('Datei erfolgreich umbenannt', '', {duration: 5000});
        this.dialogRef.close(data);
      } else {
        this.snackBar.open('Fehler beim Umbennen der Datei', '', {duration: 5000});
        this.dialogRef.close();
      }
    });
  }

}
