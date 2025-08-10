import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';
import { DownOutline } from '@ant-design/icons-angular/icons';
import { NZ_ICONS } from 'ng-zorro-antd/icon';

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));

  providers: [
  { provide: NZ_ICONS, useValue: [DownOutline] }
]