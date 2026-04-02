import {Component, Inject, OnInit} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import {FolderService} from '../data/service/folder.service';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.component.html',
  styleUrls: ['./confirm-dialog.component.css']
})
export class ConfirmDialogComponent implements OnInit {
  text: string;
  title: string;
  agree: string;
  cancel: string;

  constructor(private snackBar: MatSnackBar,
              private folderService: FolderService,
              @Inject(MAT_DIALOG_DATA) public data: any,
              private dialogRef: MatDialogRef<ConfirmDialogComponent>) {
    this.text = data.text;
    this.agree = data.agree;
    this.cancel = data.cancel;
    this.title = data.title;
  }

  ngOnInit() {
  }

  doAgree() {
    this.dialogRef.close(true);
  }

  doCancel() {
    this.dialogRef.close(false);
  }

}
