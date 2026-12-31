import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChangeLeadModalityEnum1798761700000 implements MigrationInterface {
  name = 'ChangeLeadModalityEnum1798761700000';
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE lead_modality AS ENUM ('presencial', 'virtual', 'distancia')`,
    );
    await queryRunner.query(
      `ALTER TABLE leads
        ALTER COLUMN modality TYPE lead_modality
        USING (
          CASE modality::text
            WHEN 'on_site' THEN 'presencial'::lead_modality
            WHEN 'online' THEN 'virtual'::lead_modality
            WHEN 'distance' THEN 'distancia'::lead_modality
          END
        )`,
    );
  }
  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE leads
        ALTER COLUMN modality TYPE program_modality
        USING (
          CASE modality::text
            WHEN 'presencial' THEN 'on_site'::program_modality
            WHEN 'virtual' THEN 'online'::program_modality
            WHEN 'distancia' THEN 'distance'::program_modality
          END
        )`,
    );
    await queryRunner.query(`DROP TYPE lead_modality`);
  }
}
