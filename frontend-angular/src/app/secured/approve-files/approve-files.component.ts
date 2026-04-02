import {Component, OnInit, ViewChild} from '@angular/core';
import {ApproveFiles} from '../../data/model/approveFiles';
import {SelectionModel} from '@angular/cdk/collections';
import {FileService} from '../../data/service/file.service';
import { MatDialog } from '@angular/material/dialog';
import { MatMenuTrigger } from '@angular/material/menu';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';
import {Folder} from '../../data/model/folder';
import {ConfirmDialogComponent} from '../../confirm-dialog/confirm-dialog.component';
import {FileModel} from '../../data/model/fileModel';
import {DownloadService} from '../../data/service/download.service';

@Component({
  selector: 'app-approve-files',
  templateUrl: './approve-files.component.html',
  styleUrls: ['./approve-files.component.css']
})
export class ApproveFilesComponent implements OnInit {
  displayedColumns: string[] = ['select', 'file'];
  dataSource = new MatTableDataSource<ApproveFiles>();
  selection = new SelectionModel<ApproveFiles>(true, []);

  // context menu data
  @ViewChild(MatMenuTrigger, {static: true}) contextMenu: MatMenuTrigger;
  contextMenuPosition = {x: '0px', y: '0px'};

  constructor(private fileService: FileService,
              private downloadService: DownloadService,
              private matDialog: MatDialog,
              private snackBar: MatSnackBar) {
  }

  ngOnInit(): void {
    this.loadData();
  }

  private loadData() {
    this.fileService.loadNotApprovedFiles().subscribe(data => {
      this.dataSource = new MatTableDataSource<ApproveFiles>(data);
      this.selection = new SelectionModel<ApproveFiles>(true, []);
      this.dataSource.filterPredicate = (filterData: ApproveFiles, filter: string) => {
        const dataStr = filterData.file.name.toLowerCase();
        return dataStr.includes(filter);
      };
    });
  }

  applyFilterGlobal(value: string) {
    this.dataSource.filter = value.trim().toLowerCase();
  }

  /** Whether the number of selected elements matches the total number of rows. */
  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  /** Selects all rows if they are not all selected; otherwise clear selection. */
  masterToggle() {
    this.isAllSelected() ?
      this.selection.clear() :
      this.dataSource.data.forEach(row => this.selection.select(row));
  }

  /** The label for the checkbox on the passed row */
  checkboxLabel(row?: ApproveFiles): string {
    if (!row) {
      return `${this.isAllSelected() ? 'select' : 'deselect'} all`;
    }
    return `${this.selection.isSelected(row) ? 'deselect' : 'select'} row ${row.file.id + 1}`;
  }

  onContextMenu(event: MouseEvent, element: Folder) {
    event.preventDefault();
    this.contextMenuPosition.x = event.clientX + 'px';
    this.contextMenuPosition.y = event.clientY + 'px';
    this.contextMenu.menuData = {element};
    this.contextMenu.menu.focusFirstItem('mouse');
    this.contextMenu.openMenu();
  }

  onContextMenuRemove(file: FileModel) {
    const data = {
      title: 'Datei löschen',
      text: 'Wollen Sie die Datei <i>' + file.name + '</i> wirklich löschen?',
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
        this.fileService.removeFile(file).subscribe(datas => {
          if (datas) {
            // correct
            this.snackBar.open('Die Datei wurde erfolgreich gelöscht', '', {duration: 5000});
            this.loadData();
          } else {
            // fail
            this.snackBar.open('Fehler beim Löschen der Datei', '', {duration: 5000});
          }
        });
      }
    });
  }

  onContextMenuApprove(file: FileModel) {
    const data = {
      title: 'Datei Akzeptieren',
      text: 'Wollen Sie die Datei <i>' + file.name + '</i> wirklich akzeptieren?',
      agree: 'Akzeptieren',
      cancel: 'Abbrechen'
    };

    const dialogRef = this.matDialog.open(ConfirmDialogComponent, {
      height: 'auto',
      width: '400px',
      data
    });

    dialogRef.afterClosed().subscribe(res => {
      if (res) {
        file.approved = true;
        this.fileService.updateFile(file).subscribe(update => {
          if (update) {
            this.snackBar.open('Datei erfolgreich akzeptiert', '', {duration: 5000});
            this.loadData();
          } else {
            this.snackBar.open('Fehler beim Akzeptieren der Datei', '', {duration: 5000});
          }
        });
      }
    });
  }

  doDownloadContent(file: FileModel) {
    this.downloadService.loadFile(file.id);
  }

  doApproveSelectedFiles() {
    const numberOfSelectedFiles = this.selection.selected.length;
    if (numberOfSelectedFiles === 1) {
      this.onContextMenuApprove(this.selection.selected[0].file);
    } else if (numberOfSelectedFiles > 1) {
      const data = {
        title: 'Dateien akzeptieren',
        text: 'Wollen Sie die <i>' + numberOfSelectedFiles + ' ausgewählten Dateien</i> wirklich akzeptieren?',
        agree: 'Akzeptieren',
        cancel: 'Abbrechen'
      };

      const dialogRef = this.matDialog.open(ConfirmDialogComponent, {
        height: 'auto',
        width: '400px',
        data
      });

      dialogRef.afterClosed().subscribe(res => {
        if (res) {
          const files = this.selection.selected.map(f => f.file);
          this.fileService.approveFiles(files).subscribe(appoved => {
            if (appoved) {
              this.loadData();
              this.snackBar.open('Dateien wurden erfolgreich aktiviert', '', {duration: 5000});
            } else {
              this.snackBar.open('Ein unerwarteterFehler ist aufgetreten', '', {duration: 5000});
            }
          });
        }
      });
    }
  }

  doRemoveSelectedFiles() {
    const numberOfSelectedFiles = this.selection.selected.length;
    if (numberOfSelectedFiles === 1) {
      this.onContextMenuRemove(this.selection.selected[0].file);
    } else if (numberOfSelectedFiles > 1) {
      const data = {
        title: 'Dateien löschen',
        text: 'Wollen Sie die <i>' + numberOfSelectedFiles + ' ausgewählten Dateien</i> wirklich löschen?',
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
          const files = this.selection.selected.map(f => f.file);
          this.fileService.removeFiles(files).subscribe(appoved => {
            if (appoved) {
              this.loadData();
              this.snackBar.open('Dateien wurden erfolgreich gelöscht', '', {duration: 5000});
            } else {
              this.snackBar.open('Ein unerwarteterFehler ist aufgetreten', '', {duration: 5000});
            }
          });
        }
      });
    }
  }
}
