import {Component, OnInit} from '@angular/core';
import {AuthService} from '../../authentication/auth.service';
import {ActivatedRoute} from '@angular/router';

@Component({
  selector: 'app-access-denied',
  templateUrl: './access-denied.component.html',
  styleUrls: ['./access-denied.component.css']
})
export class AccessDeniedComponent implements OnInit {
  requestedUrl: string;

  constructor(public authService: AuthService,
              private activatedRoute: ActivatedRoute,
  ) {
  }

  ngOnInit() {
    this.activatedRoute.queryParams.subscribe(params => {
      this.requestedUrl = params.returnUrl;
    });
  }

}

