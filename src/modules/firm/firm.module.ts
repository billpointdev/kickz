import { Module } from '@nestjs/common';
import { FirmController } from './firm.controller';
import { FirmService } from './firm.service';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { Firm, FirmSchema } from './schema/firm.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Firm.name, schema: FirmSchema }]),
    JwtModule.register({}),
  ],
  controllers: [FirmController],
  providers: [FirmService],
})
export class FirmModule {}
