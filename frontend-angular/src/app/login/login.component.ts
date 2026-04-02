import {Component, OnInit} from '@angular/core';
import {AuthService} from '../authentication/auth.service';
import {ActivatedRoute, Router} from '@angular/router';
import {MatSnackBar} from '@angular/material/snack-bar';
import {MatBottomSheet} from '@angular/material/bottom-sheet';
import {ContactComponent} from '../contact/contact.component';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  loginFail = false;
  logoutSuccess = false;

  constructor(private authService: AuthService,
              private snackBar: MatSnackBar,
              private matBottomSheet: MatBottomSheet,
              private router: Router,
              private activatedRoute: ActivatedRoute) {
  }

  ngOnInit() {
    if (this.activatedRoute.snapshot.queryParamMap.has('error') && this.activatedRoute.snapshot.queryParamMap.get('error')) {
      this.doShowLoginFailMessage();
    }

    if (this.activatedRoute.snapshot.queryParamMap.has('logout')) {
      this.doShowLogoutSuccessMessage();
    }

    this.loginFail = this.activatedRoute.snapshot.queryParamMap.has('error') &&
      this.activatedRoute.snapshot.queryParamMap.get('error') === 'saml';
    this.logoutSuccess = this.activatedRoute.snapshot.queryParamMap.has('logout');

    if (this.authService.isAuthenticated()) {
      this.router.navigate(['home']);
    }
  }

  samlLogin() {
    this.authService.samlLogin(this.activatedRoute.snapshot.queryParamMap.get('returnUrl'));
  }

  doShowLoginFailMessage(): void {
    const ref = this.snackBar.open('Anmeldung fehlgeschlagen', 'Zum Kontaktformular', {
      duration: 10000
    });

    // open contact form
    ref.onAction().subscribe(() => {
      this.matBottomSheet.open(ContactComponent);
    });
  }

  doShowLogoutSuccessMessage(): void {
    this.snackBar.open('Sie wurden erfolgreich abgemeldet', '', {
      duration: 5000
    });
  }
}
