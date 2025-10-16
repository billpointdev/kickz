import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { FirmDocument } from './schema/firm.schema';
import { v2 as cloudinary } from 'cloudinary';
// eslint-disable-next-line @typescript-eslint/no-require-imports
import toStream = require('buffer-to-stream');

@Injectable()
export class FirmService {
  constructor(
    @InjectModel('Firm') private readonly firmModel: Model<FirmDocument>,
  ) {}

  async uploadCloudinaryVideos(file: Express.Multer.File): Promise<string> {
    return new Promise((resolve, reject) => {
      const upload = cloudinary.uploader.upload_stream(
        {
          resource_type: 'video',
          folder: 'videos', // optional folder
        },
        (error, result) => {
          if (error) {
            console.error('Cloudinary upload error:', error);
            return reject(error);
          }
          resolve(result.secure_url); // return only video URL
        },
      );
      toStream(file.buffer).pipe(upload);
    });
  }

  async create(file: Express.Multer.File, requestData: any) {
    try {
      const cloudinaryVideoUrl = await this.uploadCloudinaryVideos(file);

      return await this.firmModel.create({
        ...requestData,
        link: cloudinaryVideoUrl,
      });
    } catch (e) {
      console.error('Error creating firm:', e);
      throw new BadRequestException(e.message || 'Failed to upload video');
    }
  }

  async findOne(id: string) {
    const firm = await this.firmModel.findById(id);

    if (!firm) {
      throw new NotFoundException('Firm not found');
    }

    return firm;
  }

  async paginate(query: any) {
    // eslint-disable-next-line prefer-const
    let { currentPage, size, search, sort } = query;

    currentPage = Number(currentPage) || 1;
    size = Number(size) || 10;
    sort = sort || 'desc';

    const searchQuery = search
      ? {
          $or: [{ category: { $regex: search, $options: 'i' } }],
        }
      : {};

    const [response, count] = await Promise.all([
      this.firmModel
        .find({
          ...searchQuery,
        })
        .skip(size * (currentPage - 1))
        .limit(size)
        .sort({ createdAt: sort }),
      this.firmModel.countDocuments({
        ...searchQuery,
      }),
    ]);

    return {
      response,
      pagination: {
        total: count,
        currentPage,
        size,
      },
    };
  }
}
