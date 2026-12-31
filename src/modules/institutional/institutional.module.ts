import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Institution } from './entities/institution.entity.js';
import { Resolution } from './entities/resolution.entity.js';
import { InstitutionalService } from './institutional.service.js';
import { InstitutionalController } from './institutional.controller.js';
@Module({
  imports: [TypeOrmModule.forFeature([Institution, Resolution])],
  controllers: [InstitutionalController],
  providers: [InstitutionalService],
  exports: [InstitutionalService],
})
export class InstitutionalModule {}
