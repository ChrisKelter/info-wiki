import { Component, OnInit } from '@angular/core';
import {AuthService} from '../authentication/auth.service';
import {ActivatedRoute, Router} from '@angular/router';

@Component({
  selector: 'app-auth-handler',
  templateUrl: './auth-handler.component.html',
  styleUrls: ['./auth-handler.component.css']
})
export class AuthHandlerComponent implements OnInit {
  login = false;
  logout = false;

  constructor(private authService: AuthService,
              private router: Router,
              private activatedRoute: ActivatedRoute) { }

  ngOnInit(): void {
    const queryParam = this.activatedRoute.snapshot.queryParamMap;
    if (queryParam.has('login')) {
      this.login = true;
      this.handleLogin();
    }

    else if (queryParam.has('logout')) {
      this.logout = true;
      this.handleLogout();
    }

    else {
      // this.router.navigate(['home']);
    }
  }

  private handleLogin() {
    this.authService.successSamlLogin().subscribe(suc => {
      if (suc) {
        const returnUrl = this.authService.getStoredReturnUrl();
        if (returnUrl) {
          this.router.navigate([returnUrl]);
        } else {
          this.router.navigate(['home']);
        }
      }

      else {
        this.router.navigate(['/loign']);
      }
    });
  }

  private handleLogout() {
    this.authService.successSamlLogout();
    this.router.navigate(['login'], {queryParams: {logout: 'true'}});
  }

}
