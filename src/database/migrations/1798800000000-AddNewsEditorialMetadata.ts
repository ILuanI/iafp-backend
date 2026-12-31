import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddNewsEditorialMetadata1798800000000
  implements MigrationInterface
{
  name = 'AddNewsEditorialMetadata1798800000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE news ADD COLUMN category varchar(80) NULL',
    );
    await queryRunner.query(
      'ALTER TABLE news ADD COLUMN facebook_url text NULL',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE news DROP COLUMN facebook_url');
    await queryRunner.query('ALTER TABLE news DROP COLUMN category');
  }
}
