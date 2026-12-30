import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JobOffer } from './entities/job-offer.entity.js';
import { InstitutionalModule } from '../institutional/institutional.module.js';
import { AcademicModule } from '../academic/academic.module.js';
import { EmploymentService } from './employment.service.js';
import { EmploymentController } from './employment.controller.js';
@Module({
  imports: [
    TypeOrmModule.forFeature([JobOffer]),
    InstitutionalModule,
    AcademicModule,
  ],
  controllers: [EmploymentController],
  providers: [EmploymentService],
})
export class EmploymentModule {}
