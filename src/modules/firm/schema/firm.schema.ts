import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type FirmDocument = Firm &
  Document & {
    updatedAt?: Date;
    createdAt?: Date;
  };

@Schema({ timestamps: true })
export class Firm {
  @Prop()
  name: string;

  @Prop()
  category: string;

  @Prop()
  link: string;
}

export const FirmSchema = SchemaFactory.createForClass(Firm);
