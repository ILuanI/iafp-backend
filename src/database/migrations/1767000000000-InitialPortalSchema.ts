import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialPortalSchema1767000000000 implements MigrationInterface {
  name = 'InitialPortalSchema1767000000000';
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE institution_type AS ENUM ('university', 'other')`,
    );
    await queryRunner.query(
      `CREATE TYPE program_type AS ENUM ('diploma_course', 'specialization')`,
    );
    await queryRunner.query(
      `CREATE TYPE program_modality AS ENUM ('online', 'on_site', 'distance')`,
    );
    await queryRunner.query(
      `CREATE TYPE media_type AS ENUM ('image', 'video')`,
    );
    await queryRunner.query(
      `CREATE TABLE institutions (id SERIAL PRIMARY KEY, name varchar(150) NOT NULL, type institution_type NOT NULL, logo_url text NULL, website text NULL)`,
    );
    await queryRunner.query(
      `CREATE TABLE resolutions (id SERIAL PRIMARY KEY, institution_id integer NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT, number varchar(50) NOT NULL, issue_date date NOT NULL, file_url text NULL, created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
    );
    await queryRunner.query(
      `CREATE TABLE areas (id SERIAL PRIMARY KEY, name varchar(100) NOT NULL UNIQUE, description text NULL)`,
    );
    await queryRunner.query(
      `CREATE TABLE programs (id SERIAL PRIMARY KEY, area_id integer NOT NULL REFERENCES areas(id) ON DELETE RESTRICT, name varchar(150) NOT NULL, slug varchar(180) NOT NULL UNIQUE, description text NULL, image_url text NULL, type program_type NOT NULL, modality program_modality NOT NULL)`,
    );
    await queryRunner.query(
      `CREATE TABLE modules (id SERIAL PRIMARY KEY, program_id integer NOT NULL REFERENCES programs(id) ON DELETE RESTRICT, name varchar(150) NOT NULL, description text NULL)`,
    );
    await queryRunner.query(
      `CREATE TABLE job_offers (id SERIAL PRIMARY KEY, institution_id integer NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT, program_id integer NULL REFERENCES programs(id) ON DELETE RESTRICT, name varchar(150) NOT NULL, description text NOT NULL, requirements jsonb NULL, responsibilities jsonb NULL, location varchar(200) NULL, vacancies smallint NOT NULL DEFAULT 1 CHECK (vacancies > 0), published_date date NOT NULL, closing_date date NULL, is_active boolean NOT NULL DEFAULT false)`,
    );
    await queryRunner.query(
      `CREATE TABLE roles (id SERIAL PRIMARY KEY, name varchar(50) NOT NULL UNIQUE, description text NULL)`,
    );
    await queryRunner.query(
      `CREATE TABLE users (id SERIAL PRIMARY KEY, role_id integer NOT NULL REFERENCES roles(id) ON DELETE RESTRICT, first_name varchar(100) NOT NULL, last_name varchar(100) NOT NULL, email varchar(150) NOT NULL UNIQUE, password_hash text NOT NULL, is_active boolean NOT NULL DEFAULT true, last_login timestamptz NULL, created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
    );
    await queryRunner.query(
      `CREATE TABLE news (id SERIAL PRIMARY KEY, title varchar(200) NOT NULL, slug varchar(220) NOT NULL UNIQUE, summary varchar(300) NOT NULL, image_url text NULL, published_at timestamptz NULL, is_published boolean NOT NULL DEFAULT false)`,
    );
    await queryRunner.query(
      `CREATE TABLE news_details (id SERIAL PRIMARY KEY, news_id integer NOT NULL UNIQUE REFERENCES news(id) ON DELETE CASCADE, content text NOT NULL)`,
    );
    await queryRunner.query(
      `CREATE TABLE media_files (id SERIAL PRIMARY KEY, news_detail_id integer NOT NULL REFERENCES news_details(id) ON DELETE CASCADE, type media_type NOT NULL, url text NOT NULL, description varchar(200) NULL, sort_order smallint NOT NULL DEFAULT 0)`,
    );
    await queryRunner.query(
      `CREATE TABLE reviews (id SERIAL PRIMARY KEY, author varchar(100) NOT NULL, comment text NOT NULL, photo_url text NULL, created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP, is_published boolean NOT NULL DEFAULT false)`,
    );
    await queryRunner.query(
      `CREATE INDEX idx_resolutions_institution_id ON resolutions(institution_id)`,
    );
    await queryRunner.query(
      `CREATE INDEX idx_programs_area_id ON programs(area_id)`,
    );
    await queryRunner.query(
      `CREATE INDEX idx_modules_program_id ON modules(program_id)`,
    );
    await queryRunner.query(
      `CREATE INDEX idx_job_offers_active_closing ON job_offers(is_active, closing_date)`,
    );
    await queryRunner.query(
      `CREATE INDEX idx_media_files_detail_order ON media_files(news_detail_id, sort_order)`,
    );
    await queryRunner.query(
      `CREATE INDEX idx_news_publication ON news(is_published, published_at)`,
    );
    await queryRunner.query(
      `CREATE INDEX idx_reviews_publication ON reviews(is_published, created_at)`,
    );
  }
  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE reviews`);
    await queryRunner.query(`DROP TABLE media_files`);
    await queryRunner.query(`DROP TABLE news_details`);
    await queryRunner.query(`DROP TABLE news`);
    await queryRunner.query(`DROP TABLE users`);
    await queryRunner.query(`DROP TABLE roles`);
    await queryRunner.query(`DROP TABLE job_offers`);
    await queryRunner.query(`DROP TABLE modules`);
    await queryRunner.query(`DROP TABLE programs`);
    await queryRunner.query(`DROP TABLE areas`);
    await queryRunner.query(`DROP TABLE resolutions`);
    await queryRunner.query(`DROP TABLE institutions`);
    await queryRunner.query(`DROP TYPE media_type`);
    await queryRunner.query(`DROP TYPE program_modality`);
    await queryRunner.query(`DROP TYPE program_type`);
    await queryRunner.query(`DROP TYPE institution_type`);
  }
}
