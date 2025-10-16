import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { RoleEnum } from '../../../common/constants/role.constant';

export type UserDocument = User &
  Document & {
    updatedAt?: Date;
    createdAt?: Date;
  };

@Schema({ timestamps: true })
export class User {
  @Prop()
  email: string;

  @Prop({
    select: false,
    minLength: [6, 'Password must be at least 6 characters'],
  })
  password: string;

  @Prop({
    enum: [RoleEnum.ADMIN, RoleEnum.CUSTOMER],
    default: RoleEnum.ADMIN,
  })
  role: string;

  @Prop({ type: [String], default: [] })
  tokens: string[];
}

export const UserSchema = SchemaFactory.createForClass(User);
