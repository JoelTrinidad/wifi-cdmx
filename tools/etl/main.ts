import { mkdir, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { runEtl } from './pipeline.ts';
import { readTable } from './read-xlsx.ts';

/** Fecha de actualización que publica el portal para el archivo usado. */
const DATASET_DATE = '2025-09-08';

const output = runEtl(await readTable(process.argv[2]), DATASET_DATE);
const sites = `${JSON.stringify(output.sites)}\n`;

await mkdir('public/data', { recursive: true });
await writeFile('public/data/sites.json', sites);
await writeFile('public/data/meta.json', `${JSON.stringify(output.meta, null, 2)}\n`);
await writeFile('tools/etl/report.md', output.report);

const kilobytes = (bytes: number) => `${Math.round(bytes / 1000)} kB`;
console.log(output.report.split('\n\n')[1]);
console.log(
  `sites.json: ${kilobytes(Buffer.byteLength(sites))}, ${kilobytes(gzipSync(sites).length)} con gzip`,
);
