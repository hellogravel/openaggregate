# @openaggregate/charts

Gradation curve charts for stone, sand and gravel, as plain SVG strings. No dependencies.

A chart draws one or more cited bands (minimum and maximum percent passing per sieve) on a log-scale sieve-opening axis. The package states no numbers of its own: sieve openings come from the sieve list you pass, and percentages from the band rows. Use it with [OpenAggregate](https://openaggregate.org) records, or with your own bands.

```sh
npm install @openaggregate/charts
```

```js
import { gradationChartForRecord } from '@openaggregate/charts';

const base = 'https://openaggregate.org/api/v1';
const record = await (await fetch(`${base}/materials/57-stone.json`)).json();
const { sieves } = await (await fetch(`${base}/sieves.json`)).json();
const { sources } = await (await fetch(`${base}/sources.json`)).json();

const svg = gradationChartForRecord(record.material, sieves, { sources, specs: ['us-va-size-57'] });
```

Or pass bands directly:

```js
import { gradationChart } from '@openaggregate/charts';

const svg = gradationChart({
  title: 'My mix',
  sieves: [
    { id: 'in-1', label: '1 in', opening_in: 1 },
    { id: 'no-4', label: 'No. 4', opening_mm: 4.75 },
  ],
  bands: [{ label: 'Target', rows: [{ sieve: 'in-1', min: 95, max: 100 }, { sieve: 'no-4', min: 0, max: 10 }] }],
});
```

A missing minimum is drawn at 0 and a missing maximum at 100. Sieves with no opening on file are left off the chart and named in a note. Options: `locale` (`en` or `es`), `title`, `subtitle`, `width`, `showSources`.

Each chart carries the credit line "OpenAggregate (openaggregate.org)" and the notice that the published state specification prevails. Charts drawn from OpenAggregate data are CC BY 4.0; keep the credit line. The code is MIT.
