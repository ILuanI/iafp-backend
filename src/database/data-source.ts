import { DataSource } from 'typeorm';
import { entities } from './entities.js';
import { InitialPortalSchema1767000000000 } from './migrations/1767000000000-InitialPortalSchema.js';
import { CreateLeadsTable1798761600000 } from './migrations/1798761600000-CreateLeadsTable.js';
import { ChangeLeadModalityEnum1798761700000 } from './migrations/1798761700000-ChangeLeadModalityEnum.js';
import { AddJobOfferImageUrl1799000000000 } from './migrations/1799000000000-AddJobOfferImageUrl.js';

export const dataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities,
  migrations: [
    InitialPortalSchema1767000000000,
    CreateLeadsTable1798761600000,
    ChangeLeadModalityEnum1798761700000,
    AddJobOfferImageUrl1799000000000,
  ],
  synchronize: false,
});
