import { buildMonitor, CompactMonitorInput, MonitorSpec } from './monitorSchema';
import { DELL_APPLE_EIZO_MODELS } from './catalog/dell_apple_eizo';
import { ASUS_BENQ_LG_MODELS } from './catalog/asus_benq_lg';
import { MSI_GIGABYTE_AOC_VIEWSONIC_MODELS } from './catalog/msi_gigabyte_aoc_viewsonic';
import { GLOBAL_BRANDS_AND_2026_MODELS } from './catalog/global_brands_and_2026_rss';
import { EXTENDED_CATALOG_MODELS } from './catalog/extended_models';
import { VIETNAM_POPULAR_GENERATIONS } from './catalog/vietnam_popular_generations';

export type { MonitorSpec, CompactMonitorInput };
export { buildMonitor };

const ALL_COMPACT_INPUTS: CompactMonitorInput[] = [
  ...DELL_APPLE_EIZO_MODELS,
  ...ASUS_BENQ_LG_MODELS,
  ...MSI_GIGABYTE_AOC_VIEWSONIC_MODELS,
  ...GLOBAL_BRANDS_AND_2026_MODELS,
  ...EXTENDED_CATALOG_MODELS,
  ...VIETNAM_POPULAR_GENERATIONS,
];

export const CURATED_MONITORS: MonitorSpec[] = ALL_COMPACT_INPUTS.map(buildMonitor);

// Danh bạ thương hiệu đầy đủ theo trang chủ DisplaySpecifications.com (Ảnh 1)
export const DISPLAY_SPECS_ALL_BRANDS: string[] = [
  'Acer',
  'AOC',
  'Apple',
  'ASRock',
  'ASUS',
  'BenQ',
  'BOE',
  'Cooler Master',
  'Corsair',
  'Dell',
  'EIZO',
  'Gigabyte',
  'Hisense',
  'HKC',
  'HP',
  'Huawei',
  'HyperX',
  'iiyama',
  'InnoCN',
  'KOORUI',
  'KTC',
  'Kuycon',
  'Lenovo',
  'LG',
  'MSI',
  'NEC',
  'NZXT',
  'Philips',
  'Pixio',
  'Razer',
  'Redmi',
  'Samsung',
  'Sharp',
  'Sony',
  'TCL',
  'Thunderobot',
  'Titan Army',
  'ViewSonic',
  'Xiaomi',
];
