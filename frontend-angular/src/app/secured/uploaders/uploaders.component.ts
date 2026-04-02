import {Component, OnInit, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {User} from '../../data/model/user';
import {UploaderInfo} from '../../data/model/uploaderInfo';
import {FormControl, FormGroup} from '@angular/forms';
import {UserService} from '../../data/service/user.service';
import {MatSort} from '@angular/material/sort';

@Component({
  selector: 'app-uploaders',
  templateUrl: './uploaders.component.html',
  styleUrls: ['./uploaders.component.css']
})
export class UploadersComponent implements OnInit {
  private sort: MatSort;
  @ViewChild(MatSort) set matSort(ms: MatSort) {
    this.sort = ms;
    this.dataSource.sort = this.sort;
    this.configTableSort();
  }

  displayedColumns: string[] = ['username', 'name', 'count'];
  dataSource: MatTableDataSource<UploaderInfo> = new MatTableDataSource<UploaderInfo>();
  uploaderInfos: UploaderInfo[];
  range = new FormGroup({
    start: new FormControl(),
    end: new FormControl()
  });

  constructor(private userService: UserService) { }

  ngOnInit(): void {
  }

  configTableSort() {
    this.dataSource.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'username':
          return item.user.username;
        case 'name':
          return item.user.lastName;
        default:
          return item[property];
      }
    };
  }
  public doUpdateTable(): void {
    const start = this.range.get('start').value;
    const end = this.range.get('end').value;
    if (start && !isNaN(start.getTime()) && end && !isNaN(end.getTime())) {
      this.userService.uploaders(start, end).subscribe(res => {
        this.uploaderInfos = res;
        this.dataSource = new MatTableDataSource<UploaderInfo>(this.uploaderInfos);
        this.dataSource.sort = this.sort;
      });
    }
  }

}
