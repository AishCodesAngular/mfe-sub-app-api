import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { enableProdMode } from '@angular/core';
import { FirstFormModule } from './app/first-form/first-form.module';
import { SecondFormModule } from './app/second-form/second-form.module';

enableProdMode();

(async () => {
  // Each MFE can be bootstrapped like this
  await platformBrowserDynamic().bootstrapModule(FirstFormModule);
  await platformBrowserDynamic().bootstrapModule(SecondFormModule);

  console.log('✅ All MFEs bootstrapped successfully!');
})();
