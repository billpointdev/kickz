import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import { UserDocument } from './schema/user.schema';
import { generateIdentifier } from '../../common/utils/unique.utils';
import { TokenService } from '../token/token.service';
import { CreateTokenDto } from '../token/dto/create-token.dto'; // ✅ assuming you have a TokenService

@Injectable()
export class UserService {
  constructor(
    @InjectModel('User') private readonly userModel: Model<UserDocument>,
    private readonly jwtService: JwtService,
    private readonly tokenService: TokenService,
  ) {}

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }

  async userDetails(query: object): Promise<UserDocument | null> {
    return this.userModel.findOne(query).select('+password');
  }

  async validateUser(email: string, password: string): Promise<UserDocument> {
    const user = await this.userDetails({ email });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return user;
  }

  async login(request: LoginDto): Promise<{ user: any; accessToken: string }> {
    const { email, password } = request;

    const user = await this.validateUser(email, password);

    const accessToken = this.jwtService.sign({
      _id: user._id,
      role: user.role,
      generator: generateIdentifier(),
    });
    await this.tokenService.create(<CreateTokenDto>{
      user: user._id,
      token: accessToken,
    });

    return {
      user,
      accessToken,
    };
  }

  async logout(user: any) {
    await this.userModel.findByIdAndUpdate(user._id, {
      $set: { tokens: [] },
    });

    await this.tokenService.logout(user._id);
  }
}
