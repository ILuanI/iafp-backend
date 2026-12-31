import { DataSource } from 'typeorm';
import { entities } from './entities.js';
import { InitialPortalSchema1767000000000 } from './migrations/1767000000000-InitialPortalSchema.js';
import { MakeProgramClassificationOptional1798700000000 } from './migrations/1798700000000-MakeProgramClassificationOptional.js';
import { AddNewsEditorialMetadata1798800000000 } from './migrations/1798800000000-AddNewsEditorialMetadata.js';

export const dataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities,
  migrations: [InitialPortalSchema1767000000000, MakeProgramClassificationOptional1798700000000, AddNewsEditorialMetadata1798800000000],
  synchronize: false,
});
