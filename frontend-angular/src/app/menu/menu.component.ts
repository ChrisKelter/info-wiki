import {Component, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChange, SimpleChanges} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {MenuProperties} from './menuProperties';
import {AuthService} from '../authentication/auth.service';
import {UserService} from '../data/service/user.service';
import {User} from '../data/model/user';
import {Observable, Subscription} from 'rxjs';
import { EventEmitter } from '@angular/core';
import {environment} from '../../environments/environment';
import {FileService} from '../data/service/file.service';
import {RxStompService} from '@stomp/ng2-stompjs';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.css']
})
export class MenuComponent implements OnInit, OnDestroy  {
  @Input() properties: MenuProperties;
  @Input() events: Observable<void>;
  @Output() searchValueEvent = new EventEmitter<string>();
  currentUser: User;
  searchValue: string = null;
  searchFieldClass = 'menu-search';
  menuTitleClass = 'menu-titel';
  private eventsSubscription: Subscription;
  approveFiles = 0;
  private socketSubscription: Subscription;

  constructor(public authService: AuthService,
              public userService: UserService,
              private router: Router,
              private fileService: FileService,
              private rxStompService: RxStompService) {
  }

  ngOnInit(): void {
    this.eventsSubscription = this.events.subscribe(() => this.updateMenu());
    this.router.events.subscribe(event => {
      this.resetFilter();
    });
  }

  ngOnDestroy() {
    this.eventsSubscription.unsubscribe();
    if (this.socketSubscription) {
      this.socketSubscription.unsubscribe();
    }
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.searchValueEvent.emit(filterValue);
  }

  updateMenu() {
    if (!this.currentUser && this.authService.isAuthenticated()) {
      this.userService.loadCurrentUser().subscribe(user => this.currentUser = user);

      // load number of approved files
      if (this.authService.isAdmin() && !this.socketSubscription) {
        this.loadNumberOfNotApprovedFiles();
      }
    } else if (!this.authService.isAuthenticated()) {
      this.currentUser = null;
    }
  }

  loadNumberOfNotApprovedFiles() {
    if (this.authService.isAdmin()) {
      this.fileService.loadNumberOfNotApprovedFiles().subscribe(data => this.approveFiles = data);

      this.socketSubscription = this.rxStompService.watch(environment.socketChannel).subscribe(next => {
          if (next.body && next.body === 'update') {
            this.fileService.loadNumberOfNotApprovedFiles().subscribe(data => this.approveFiles = data);
          }
        }
      );
    }
  }

  resetFilter() {
    if (this.properties.searchField) {
      this.searchValue = null;
    }
    this.searchFieldClass = 'menu-search';  // hide search for mobile
    this.menuTitleClass = 'menu-titel'; // show title for mobile
  }

  toggleFilterInput() {
    if (this.searchFieldClass === 'menu-search-mobile-show') {
      this.searchFieldClass = 'menu-search';  // hide search for mobile
      this.menuTitleClass = 'menu-titel'; // show title for mobile
    }

    else {
      this.searchFieldClass = 'menu-search-mobile-show';  // show search for mobile
      this.menuTitleClass = 'menu-title-mobile-hide';  // hide title for mobile
    }
  }



  doLogout() {
    this.authService.logout();
    this.router.navigate(['login']);
  }
}
