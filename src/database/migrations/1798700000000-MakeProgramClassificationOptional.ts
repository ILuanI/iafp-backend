import { MigrationInterface, QueryRunner } from 'typeorm';

export class MakeProgramClassificationOptional1798700000000
  implements MigrationInterface
{
  name = 'MakeProgramClassificationOptional1798700000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE programs ALTER COLUMN type DROP NOT NULL',
    );
    await queryRunner.query(
      'ALTER TABLE programs ALTER COLUMN modality DROP NOT NULL',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      "UPDATE programs SET type = 'diploma_course' WHERE type IS NULL",
    );
    await queryRunner.query(
      "UPDATE programs SET modality = 'online' WHERE modality IS NULL",
    );
    await queryRunner.query(
      'ALTER TABLE programs ALTER COLUMN type SET NOT NULL',
    );
    await queryRunner.query(
      'ALTER TABLE programs ALTER COLUMN modality SET NOT NULL',
    );
  }
}
