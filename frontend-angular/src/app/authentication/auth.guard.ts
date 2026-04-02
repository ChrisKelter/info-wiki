import {Injectable} from '@angular/core';
import {ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot} from '@angular/router';
import {AuthService} from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {
  }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const allowedRoles = route.data.allowedRoles;
    if (allowedRoles && this.authService.isAuthenticated()) {
      if (this.authService.hasAuthority(allowedRoles)) {
        return true;
      } else {
        this.router.navigate(['/access-denied'], {queryParams: {returnUrl: state.url}});
        return false;
      }
    } else if (this.authService.isAuthenticated()) {
      return true;
    } else {
      // not logged in so redirect to login page with the return url
      this.router.navigate(['/login'], {queryParams: {returnUrl: state.url}});
      return false;
    }
  }
}
