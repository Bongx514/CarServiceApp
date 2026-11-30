import { Component, Input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-page-loader',
  styleUrl: './page-loader.less',
  templateUrl: './page-loader.html',
})
export class PageLoader {
  @Input() message = 'Preparing your page...';
}
