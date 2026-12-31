import { DataSource } from 'typeorm';
import { entities } from './entities.js';
import { InitialPortalSchema1767000000000 } from './migrations/1767000000000-InitialPortalSchema.js';

export const dataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities,
  migrations: [InitialPortalSchema1767000000000],
  synchronize: false,
});
