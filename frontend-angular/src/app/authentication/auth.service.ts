import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {UserService} from '../data/service/user.service';
import {environment} from '../../environments/environment';
import {map} from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  constructor(private http: HttpClient, private userService: UserService) {

  }


  samlLogin(returnUrl: string) {
    if (returnUrl) {
      const now = new Date();
      const item = {
        value: returnUrl,
        exp: now.getTime() + environment.login_url_ttl
      };
      localStorage.setItem(environment.local_login_url, JSON.stringify(item));
    }
    window.location.href = (environment.restApiUrl + environment.samlLoginUrl);
  }

  getStoredReturnUrl() {
    const itemStr = localStorage.getItem(environment.local_login_url);

    // not stored
    if (!itemStr) {
      return null;
    }

    const item = JSON.parse(itemStr);
    const now = new Date();
    if (now <= item.exp) {
      localStorage.removeItem(environment.local_login_url);
      return item.value;
    }

    // expired
    localStorage.removeItem(environment.local_login_url);
    return null;
  }

  successSamlLogin() {
    return this.userService.loadCurrentUser().pipe(map(data => {
      if (data.username && data.roles) {
        localStorage.setItem(environment.local_username, data.username);
        localStorage.setItem(environment.local_roles, JSON.stringify(data.roles));
        return true;
      }
      return false;
    }
    ));
  }

  public logout() {
    window.location.href = (environment.restApiUrl + environment.samlLogoutUrl);
  }

  public successSamlLogout() {
    localStorage.clear();
  }

  public isAuthenticated(): boolean {
    return localStorage.getItem(environment.local_username) !== null;
  }

  /**
   * Retrieve roles of current user
   */
  public getRoles(): string[] {
    return JSON.parse(localStorage.getItem(environment.local_roles)) ?? [];
  }

  public getUsername(): string {
    return localStorage.getItem(environment.local_username);
  }

  /**
   * Checks if current user has specific authority / role. Return if user has role
   * @param roles to check
   * @return boolean
   */
  public hasAuthority(roles: string[]): boolean {
    for (const role of roles) {
      if (this.getRoles().includes(role)) {
        return true;
      }
    }
    return false;
  }

  public isAdmin(): boolean {
    return this.hasAuthority(['ADMIN']);
  }
}
