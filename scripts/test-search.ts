// Quick sanity test for smart search (run: npx tsx scripts/test-search.ts)
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {} };
(globalThis as any).import_meta_env = {};
import { CURATED_MONITORS } from '../src/data/monitors';
import { smartSearch, suggestSimilar } from '../src/services/smartSearch';

const queries = [
  'dell u 2417', 'U2417H', 'u2417hj', '2417', 'Dell-U2417', 'del u2417',
  'u2471h', 'pa278vc', 'asus pa 278', 'lg 27up85', 'màn hình dell 27 inch',
  'man hinh asus 27', '4k oled', 'ips black', 'LM270WR9', 'macbook pro',
  'ss viewfinity s9', 'gb m27q', 'benq sw 272', 'eizo cg2700',
];

for (const q of queries) {
  const r = smartSearch(CURATED_MONITORS, q).slice(0, 3);
  const top = r.map((x) => `${x.monitor.brand} ${x.monitor.model} [${x.matchType}]`).join(' | ');
  const sug = r.length ? '' : ' => suggest: ' + suggestSimilar(CURATED_MONITORS, q, 3).map((m) => m.model).join(', ');
  console.log(`${q.padEnd(24)} -> ${top || '(none)'}${sug}`);
}
console.log('Total monitors:', CURATED_MONITORS.length);
