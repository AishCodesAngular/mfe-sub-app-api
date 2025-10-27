import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { SecondFormModule } from './app/second-form/second-form.module';


platformBrowserDynamic().bootstrapModule(SecondFormModule)
  .catch(err => console.error(err));
