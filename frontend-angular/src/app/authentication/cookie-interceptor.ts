import {Injectable} from '@angular/core';
import {HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest} from '@angular/common/http';
import {Observable, throwError} from 'rxjs';
import {catchError} from 'rxjs/operators';
import {Router} from '@angular/router';

/**
 * Cookie Interceptor adds the cookies by setting withCredentials to every request
 *
 * if not logged in, a redirect to the login page will happen
 */
@Injectable({
  providedIn: 'root'
})
export class CookieInterceptor implements HttpInterceptor {
  constructor(private router: Router) {
  }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next
      .handle(req.clone({withCredentials: true}))
      .pipe(catchError(err => {
        if (err instanceof HttpErrorResponse && err.status === 401) {
          this.handleUnauthorizedError();
        }
        return throwError(err);
      }));
  }


  /**
   * Sends request to log in again
   */
  private handleUnauthorizedError() {
    if (window.location.href.search('login') < 0) {
      localStorage.clear();
      this.router.navigate(['/login'], {queryParams: {returnUrl: this.router.routerState.snapshot.url}});
    }
  }
}
