import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddJobOfferImageUrl1799000000000 implements MigrationInterface {
  name = 'AddJobOfferImageUrl1799000000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE job_offers ADD COLUMN image_url text NULL`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE job_offers DROP COLUMN image_url`,
    );
  }
}
