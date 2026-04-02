import { Component, OnInit } from '@angular/core';
import {AbstractControl, FormBuilder, FormGroup, ValidationErrors, ValidatorFn, Validators} from '@angular/forms';
import {MatBottomSheetRef} from '@angular/material/bottom-sheet';
import {FileValidator} from 'ngx-material-file-input';
import {ContactService} from '../data/service/contact.service';
import {Contact} from '../data/model/contact';
import {environment} from '../../environments/environment';
import {ReCaptchaV3Service, ScriptService} from 'ngx-captcha';
import {MatSnackBar} from '@angular/material/snack-bar';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css']
})
export class ContactComponent implements OnInit {
  formGroup: FormGroup;
  readonly maxSize = 1048576;
  readonly maxLengthMessage = 500;
  readonly maxLengthCID = 15;
  readonly maxLength = 50;
  // recaptcha
  siteKey = environment.recaptcha_site_key;
  recaptcha: any = null;


  constructor(private formBuilder: FormBuilder,
              private sheetRef: MatBottomSheetRef<ContactComponent>,
              private contactService: ContactService,
              private reCaptchaV3Service: ReCaptchaV3Service,
              private scriptService: ScriptService,
              private snackBar: MatSnackBar) {
    this.formGroup = this.formBuilder.group({
      name: [undefined, Validators.required],
      email: [undefined, Validators.compose([Validators.required, Validators.email])],
      c_id: [undefined, Validators.required],
      file: [undefined, Validators.compose([Validators.required, FileValidator.maxContentSize(this.maxSize), this.fileTypeValidation()])],
      message: [undefined, Validators.required]
    });
  }

  ngOnInit(): void {
  }

  doClose(): void {
    this.sheetRef.dismiss();
  }

  initSendForm(): void {
    this.formGroup.disable();
    this.scriptService.cleanup();
    const token = this.reCaptchaV3Service.execute(this.siteKey, 'homepage', token => {
      this.doSend(token);
    }, {
      useGlobalDomain: false
    });
  }

  private doSend(token: string): void {
    const contactData: Contact = {
      name: this.formGroup.get('name').value,
      email: this.formGroup.get('email').value,
      cId: this.formGroup.get('c_id').value,
      message: this.formGroup.get('message').value,
      token
    };
    const file = this.formGroup.get('file').value.files[0];
    this.contactService.sendContactRequest(file, contactData).subscribe(success => {
      this.snackBar.open('Nachricht erfolgreich gesendet', '', {duration: 5000});
      this.doClose();
    }, error => {
      this.formGroup.reset();
      this.formGroup.enable();
      this.snackBar.open('Fehler beim senden, bitte erneut ausfüllen', '', {
        duration: 5000
      });
    });
  }

  private fileTypeValidation(): ValidatorFn {
    return (control: AbstractControl): {[key: string]: any} | null => {
      const valid = (control && control.value && control.value._fileNames && control.value._fileNames.endsWith('pdf'));
      return !valid ? {fileType: {value: control.value}} : null;
    };
  }

  get captchaTheme(): 'dark' | 'light' {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
}
