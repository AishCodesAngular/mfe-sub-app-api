import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { FirstFormModule } from './app/first-form/first-form.module';


platformBrowserDynamic().bootstrapModule(FirstFormModule)
  .catch(err => console.error(err));
