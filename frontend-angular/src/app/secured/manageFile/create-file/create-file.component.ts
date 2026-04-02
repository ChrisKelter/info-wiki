import {Component, Inject, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {Folder} from '../../../data/model/folder';
import {FileModel} from '../../../data/model/fileModel';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import {FileService} from '../../../data/service/file.service';
import {HttpEventType} from '@angular/common/http';

@Component({
  selector: 'app-create-file',
  templateUrl: './create-file.component.html',
  styleUrls: ['./create-file.component.css']
})
export class CreateFileComponent implements OnInit {
  formGroupSingle: FormGroup;
  formGroupMultiple: FormGroup;
  folder: Folder;
  inProgress = false;
  progress = 0;

  constructor(private formBuilder: FormBuilder,
              private fileService: FileService,
              private snackBar: MatSnackBar,
              @Inject(MAT_DIALOG_DATA) public data: any,
              private dialogRef: MatDialogRef<CreateFileComponent>) {
    this.folder = data.folder;
    this.formGroupSingle = this.formBuilder.group({
      name: [undefined],
      file: [undefined, Validators.required]
    });

    this.formGroupMultiple = this.formBuilder.group({
      files: [undefined, Validators.required]
    });
  }

  ngOnInit() {
  }

  close() {
    this.dialogRef.close();
  }

  saveSingle() {
    this.formGroupSingle.disable();
    const name = this.formGroupSingle.get('name').value;
    const file = this.formGroupSingle.get('file').value.files[0];

    this.inProgress = true;
    this.fileService.createFile(file, name, this.folder.id).subscribe(event => {
      switch (event.type) {
        case HttpEventType.UploadProgress:
          this.progress = Math.round(event.loaded / event.total * 100);
          break;
        case HttpEventType.Response:
          this.validateSingleUpload(event.body);
          break;
      }
    }, error => {
      this.validateSingleUpload(null);
    });
  }

  saveMultiple() {
    this.formGroupMultiple.disable();
    const files = this.formGroupMultiple.get('files').value.files;

    this.inProgress = true;
    this.fileService.createMultipleFiles(files, this.folder.id).subscribe(event => {
      switch (event.type) {
        case HttpEventType.UploadProgress:
          this.progress = Math.round(event.loaded / event.total * 100);
          break;
        case HttpEventType.Response:
          this.validateMultipleUpload(event.body);
          break;
      }
    }, error => {
      this.validateMultipleUpload(null);
    });
  }

  private validateSingleUpload(data: FileModel) {
    if (data) {
      if (data) {
        this.snackBar.open('Datei wurde erfolgreich geladen', '', {duration: 5000});
        this.dialogRef.close(data);
      } else {
        this.snackBar.open('Fehler beim Laden der Datei', '', {duration: 5000});
        this.dialogRef.close();
      }
    }
  }

  private validateMultipleUpload(data: FileModel[]) {
    if (data) {
      this.snackBar.open('Dateien wurde erfolgreich geladen', '', {duration: 5000});
      this.dialogRef.close(data);
    } else {
      this.snackBar.open('Fehler beim Laden der Dateien', '', {duration: 5000});
      this.dialogRef.close();
    }
  }

}
