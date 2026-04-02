import {Component, OnInit, ViewChild} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import {User} from '../../data/model/user';
import {UserService} from '../../data/service/user.service';
import {ConfirmDialogComponent} from '../../confirm-dialog/confirm-dialog.component';
import {UpdateUserDialogComponent} from './update-user-dialog/update-user-dialog.component';

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css']
})
export class UsersComponent implements OnInit {
  displayedColumns: string[] = ['username', 'name', 'action'];
  dataSource: MatTableDataSource<User>;
  users = new Array<User>();

  @ViewChild(MatPaginator, {static: true}) paginator: MatPaginator;
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  constructor(private userService: UserService,
              private matDialog: MatDialog,
              private snackBar: MatSnackBar) {
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.userService.loadAllUsers().subscribe(data => {
      if (data) {
        this.users = data;
        this.dataSource = new MatTableDataSource<User>(this.users);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.configFilterAndSort();
      }
    });
  }

  configFilterAndSort() {
    this.dataSource.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'name':
          return item.lastName;
        default:
          return item[property];
      }
    };

    this.dataSource.filterPredicate = (filterData: User, filter: string) => {
      const filterValue = filter.toLowerCase();
      const username = filterData.username.toLowerCase();
      const firstName = filterData.firstName.toLowerCase();
      const lastName = filterData.lastName.toLowerCase();
      const name = firstName + ' ' + lastName;
      return username.includes(filterValue) || firstName.includes(filterValue)
        || lastName.includes(filterValue) || name.includes(filterValue);
    };
  }

  applyFilterGlobal(value: string) {
    this.dataSource.filter = value.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  openUpdateUserDialog(user: User) {
    const dialogRef = this.matDialog.open(UpdateUserDialogComponent, {
      height: 'auto',
      width: '400px',
      data: {
        user,
      }
    });

    dialogRef.afterClosed().subscribe(data => {
      if (data) {
        this.loadData();
      }
    });
  }

  openRemoveUserDialog(user: User) {
    const data = {
      title: 'Benutzer löschen',
      text: 'Wollen Sie den Benutzer <i>' + user.username + '</i> wirklich löschen?',
      agree: 'Löschen',
      cancel: 'Abbrechen'
    };

    const dialogRef = this.matDialog.open(ConfirmDialogComponent, {
      height: 'auto',
      width: '400px',
      data
    });

    dialogRef.afterClosed().subscribe(res => {
      if (res) {
        this.userService.removeUser(user).subscribe(datas => {
          if (datas) {
            // correct
            this.snackBar.open('Der Benutzer wurde erfolgreich gelöscht', '', {duration: 5000});
            this.loadData();
          } else {
            // fail
            this.snackBar.open('Fehler beim Löschen des Benutzers', '', {duration: 5000});
          }
        }, error => {
          // fail
          this.snackBar.open('Fehler beim Löschen des Benutzers', '', {duration: 5000});
        });
      }
    });
  }

}
