import { dataSource } from './data-source.js';
await dataSource.initialize();
try {
  await dataSource.runMigrations();
  console.log('Database migrations completed.');
} finally {
  await dataSource.destroy();
}
