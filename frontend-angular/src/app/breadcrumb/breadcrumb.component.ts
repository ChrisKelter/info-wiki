import {ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges} from '@angular/core';
import {Folder} from '../data/model/folder';
import {ResizedEvent} from 'angular-resize-event';
import {element} from 'protractor';

@Component({
  selector: 'app-breadcrumb',
  templateUrl: './breadcrumb.component.html',
  styleUrls: ['./breadcrumb.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BreadcrumbComponent implements OnChanges {
  @Input() breadcrumb: Folder[] = new Array<Folder>();
  breadcrumbSub: Folder[] = new Array<Folder>();

  constructor(private changeDetectorRef: ChangeDetectorRef) {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.breadcrumb.currentValue.length > 0) {
      this.breadcrumbSub = [];
      // setTimeout is still needed although for waiting of just 0 ms
      setTimeout(() => {
        this.changeDetectorRef.markForCheck();
      }, 0);
    }
  }

  isTextOverflow(): boolean {
    const offset = 100; // Home button and arrow
    const frame = document.getElementById('breadcrum');
    const child = document.getElementById('breadcrum-child');


    if (frame && child) {
      if (child.offsetWidth + offset > frame.offsetWidth && this.breadcrumb.length > 0) {
        this.moveBreadcrumbsToBreadcrumbSub(frame, child, offset);
      } else if (frame.offsetWidth - child.offsetWidth - offset > 300 && this.breadcrumbSub.length > 0) {
        this.breadcrumb.unshift(this.breadcrumbSub.pop());
      }
      return this.breadcrumbSub.length > 0;
    } else {
      return false;
    }
  }

  private moveBreadcrumbsToBreadcrumbSub(frame, child, offset): void {
    const breadcrumbElements = Array.from(document.getElementsByClassName('breadcrumb-elements'));
    const frameWidth = frame.offsetWidth;

    let childMoveWith = child.offsetWidth;
    const crumbsToMove = new Array<Folder>();
    for (let i = 0; i < breadcrumbElements.length; i++) {
      childMoveWith -= breadcrumbElements[i].clientWidth;
      crumbsToMove.push(this.breadcrumb[i]);

      if (childMoveWith + offset < frameWidth) {
        break;
      }
    }
    this.breadcrumbSub = this.breadcrumbSub.concat(crumbsToMove);
    this.breadcrumb.splice(0, crumbsToMove.length);
  }

  onBreadcrumbResize(event: ResizedEvent) {
    this.changeDetectorRef.markForCheck();
  }
}
