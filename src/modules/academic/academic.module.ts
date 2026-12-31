import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Area } from './entities/area.entity.js';
import { Program } from './entities/program.entity.js';
import { CourseModule } from './entities/course-module.entity.js';
import { AcademicService } from './academic.service.js';
import { AcademicController } from './academic.controller.js';
@Module({
  imports: [TypeOrmModule.forFeature([Area, Program, CourseModule])],
  controllers: [AcademicController],
  providers: [AcademicService],
  exports: [AcademicService],
})
export class AcademicModule {}
