import {Component, OnInit} from '@angular/core';
import {AuthService} from './authentication/auth.service';
import {MenuProperties} from './menu/menuProperties';
import {FolderComponent} from './secured/folder/folder.component';
import {Subject} from 'rxjs';
import {UsersComponent} from './secured/users/users.component';
import {ApproveFilesComponent} from './secured/approve-files/approve-files.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  menuProperties: MenuProperties = new MenuProperties();
  eventsSubject: Subject<void> = new Subject<void>();
  currentObject: any;

  constructor(public authService: AuthService) {
  }

  onActivate(routeObject) {
    this.menuProperties.authenticated = this.authService.isAuthenticated();
    this.currentObject = routeObject;

    if (routeObject instanceof FolderComponent) {
      this.menuProperties.searchField = true;
      this.menuProperties.searchFieldPlaceholder = 'Ordner durchsuchen';
    }

    else if (routeObject instanceof UsersComponent) {
      this.menuProperties.searchField = true;
      this.menuProperties.searchFieldPlaceholder = 'Benutzer durchsuchen';
    }

    else if (routeObject instanceof ApproveFilesComponent) {
      this.menuProperties.searchField = true;
      this.menuProperties.searchFieldPlaceholder = 'Dateien durchsuchen';
    }

    else {
      this.menuProperties.searchField = false;
    }

    this.eventsSubject.next();
  }

  doFilter(data) {
    if (this.currentObject instanceof FolderComponent || this.currentObject instanceof UsersComponent ||
    this.currentObject instanceof ApproveFilesComponent) {
      this.currentObject.applyFilterGlobal(data);
    }
  }
}
