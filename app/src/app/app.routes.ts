import { Routes } from '@angular/router';
import { ExportScreen } from './ui/export/export.screen';
import { RecapScreen } from './ui/recap/recap.screen';
import { ScanScreen } from './ui/scan/scan.screen';

export const routes: Routes = [
  { path: '', component: ScanScreen },
  { path: 'recap', component: RecapScreen },
  { path: 'export', component: ExportScreen },
  { path: '**', redirectTo: '' },
];
