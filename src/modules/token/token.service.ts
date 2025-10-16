import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Token, TokenDocument } from './schema/token.schema';
import { Model } from 'mongoose';
import { CreateTokenDto } from './dto/create-token.dto';

@Injectable()
export class TokenService {
  constructor(
    @InjectModel(Token.name) private readonly tokenModel: Model<TokenDocument>,
  ) {}

  async create({ user, token }: CreateTokenDto) {
    return this.tokenModel.findOneAndUpdate(
      { user },
      { token },
      { upsert: true, setDefaultsOnInsert: true },
    );
  }

  async logout(userId: string): Promise<void> {
    await this.tokenModel.findOneAndDelete({ user: userId });
  }
}
