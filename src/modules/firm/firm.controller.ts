import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FirmService } from './firm.service';
import { DATA_FETCH, FIRM_CREATED } from '../../common/constants/role.constant';
import { ResponseMessage } from '../../common/decorators/response.decorator';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { Public } from '../../common/decorators/public.decorator';

@Controller('firm')
export class FirmController {
  constructor(private readonly firmService: FirmService) {}

  @Post('upload')
  @ResponseMessage(FIRM_CREATED)
  @UseInterceptors(FileFieldsInterceptor([{ name: 'link', maxCount: 1 }]))
  async uploadVideo(
    @UploadedFiles() files: { link?: Express.Multer.File[] },
    @Body() requestData: any,
  ) {
    const file = files?.link?.[0];
    if (!file) throw new BadRequestException('No video uploaded');

    return await this.firmService.create(file, requestData);
  }

  @Get(':id')
  @Public()
  @ResponseMessage(DATA_FETCH)
  async findOne(@Param('id') id: string) {
    return await this.firmService.findOne(id);
  }

  @Get()
  @Public()
  @ResponseMessage(DATA_FETCH)
  async paginate(@Query() filter) {
    return await this.firmService.paginate(filter);
  }
}
