import { Module } from '@nestjs/common';
import { ActuacionesController } from './actuaciones.controller';
import { ActuacionesService } from './actuaciones.service';

@Module({
  controllers: [ActuacionesController],
  providers: [ActuacionesService],
})
export class ActuacionesModule {}
