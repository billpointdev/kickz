import { Body, Controller, Post, Req } from '@nestjs/common';
import { UserService } from './user.service';
import { ResponseMessage } from '../../common/decorators/response.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { ILoginResponse } from '../../common/interfaces/login.interface';
import { LOGGED_IN, LOGGED_OUT } from '../../common/constants/role.constant';
import { LoginDto } from './dto/login.dto';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Public()
  @Post()
  @ResponseMessage(LOGGED_IN)
  async login(@Body() requestData: LoginDto): Promise<ILoginResponse> {
    const data = await this.userService.login(requestData);

    return JSON.parse(JSON.stringify(data));
  }

  @Post('logout')
  @ResponseMessage(LOGGED_OUT)
  async logout(@Req() req) {
    await this.userService.logout(req.user);
    return null;
  }
}
