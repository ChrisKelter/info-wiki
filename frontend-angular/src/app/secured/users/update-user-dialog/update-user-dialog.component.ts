import {Component, Inject, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import {UserService} from '../../../data/service/user.service';
import {User} from '../../../data/model/user';
import {UserRoles} from '../../../data/model/userRoles';
import {CustomErrorStateMatcher} from '../../../global/customErrorStateMatcher';

@Component({
  selector: 'app-update-user-dialog',
  templateUrl: './update-user-dialog.component.html',
  styleUrls: ['./update-user-dialog.component.css']
})
export class UpdateUserDialogComponent implements OnInit {
  user: User;
  formGroup: FormGroup;
  roles = Object.values(UserRoles);
  constructor(private formBuilder: FormBuilder,
              private snackBar: MatSnackBar,
              private userService: UserService,
              @Inject(MAT_DIALOG_DATA) public data: any,
              private dialogRef: MatDialogRef<UpdateUserDialogComponent>) {
    this.user = Object.assign(new User(), data.user);
    this.formGroup = this.formBuilder.group({
      username: [{value: this.user.username, disabled: true}, Validators.required],
      firstName: [this.user.firstName, Validators.required],
      lastName: [this.user.lastName, Validators.required],
      email: [this.user.email, Validators.compose([Validators.required, Validators.email])],
      roles: [this.user.roles, Validators.required],
      enabled: [this.user.enabled]
    });
  }

  ngOnInit(): void {
  }

  save(): void {
    this.formGroup.disable();
    const updateUser = Object.assign(new User(), this.user);
    updateUser.firstName = this.formGroup.get('firstName').value;
    updateUser.lastName = this.formGroup.get('lastName').value;
    updateUser.email = this.formGroup.get('email').value;
    updateUser.roles = this.formGroup.get('roles').value;
    updateUser.enabled = this.formGroup.get('enabled').value;

    this.userService.updateUser(updateUser).subscribe(data => {
      if (data) {
        this.snackBar.open('Benutzer wurde erfolgreich geändert', '', {duration: 5000});
        this.dialogRef.close(true);
      } else {
        this.snackBar.open('Fehler beim Speichern der Änderungen', '', {duration: 5000});
        this.dialogRef.close(false);
      }
    });
  }

  close(): void {
    this.dialogRef.close(false);
  }

}
