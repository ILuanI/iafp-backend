import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateLeadsTable1798761600000 implements MigrationInterface {
  name = 'CreateLeadsTable1798761600000';
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE leads (
        id SERIAL PRIMARY KEY,
        first_name varchar(100) NOT NULL,
        last_name varchar(100) NOT NULL,
        phone varchar(20) NOT NULL,
        dni varchar(8) NOT NULL,
        city varchar(100) NOT NULL,
        modality program_modality NOT NULL,
        program_id integer NOT NULL REFERENCES programs(id) ON DELETE RESTRICT,
        email varchar(150) NOT NULL,
        created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT chk_leads_dni_format CHECK (dni ~ '^[0-9]{8}$'),
        CONSTRAINT chk_leads_email_format CHECK (email ~* '^[^@[:space:]]+@[^@[:space:]]+\\.[^@[:space:]]+$')
      )`,
    );
    await queryRunner.query(
      `CREATE INDEX idx_leads_program_id ON leads(program_id)`,
    );
    await queryRunner.query(`CREATE INDEX idx_leads_dni ON leads(dni)`);
    await queryRunner.query(`CREATE INDEX idx_leads_email ON leads(email)`);
  }
  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE leads`);
  }
}
