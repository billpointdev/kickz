import { Module } from '@nestjs/common';
import { SpacesService } from './spaces.service';
import { DoSpacesProvider } from './config';

@Module({
  controllers: [],
  providers: [SpacesService, DoSpacesProvider],
  exports: [SpacesService],
})
export class SpacesModule {}
