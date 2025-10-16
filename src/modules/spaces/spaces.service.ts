import { Inject, Injectable } from '@nestjs/common';
import * as AWS from 'aws-sdk';
import { DoSpacesServiceLib } from './config';
import { environment } from '../../common/config/environment';
import { generateIdentifier } from '../../common/utils/unique.utils';
import { v2 as cloudinary } from 'cloudinary';
// eslint-disable-next-line @typescript-eslint/no-require-imports
import toStream = require('buffer-to-stream');

@Injectable()
export class SpacesService {
  constructor(@Inject(DoSpacesServiceLib) private readonly s3: AWS.S3) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }

  async setObjectACL(
    bucketName: string,
    key: string,
    acl: string,
  ): Promise<void> {
    const params = {
      Bucket: bucketName,
      Key: key,
      ACL: acl,
    };

    await this.s3.putObjectAcl(params).promise();
  }

  async uploadFile(file) {
    if (!file) return null;
    // Precaution to avoid having 2 files with the same name
    const fileName = `${generateIdentifier()}`;

    // Return a promise that resolves only when the file upload is complete
    return new Promise((resolve, reject) => {
      this.s3.putObject(
        {
          Bucket: environment.DOS.BUCKET_NAME,
          Key: fileName,
          Body: file.buffer,
          ContentType: file.mimetype,
          ACL: 'public-read',
        },
        (error: AWS.AWSError) => {
          if (!error) {
            resolve(
              `https://${environment.DOS.BUCKET_NAME}.${environment.DOS.SPACE_LINK}/${fileName}`,
            );
          } else {
            reject(
              new Error(
                `DoSpacesService_ERROR: ${
                  error.message || 'Something went wrong'
                }`,
              ),
            );
          }
        },
      );
    });
  }

  async uploadChunkToS3(
    bucketName: string,
    key: string,
    data: Buffer,
    partNumber: number,
    uploadId: string,
  ) {
    const params = {
      Bucket: bucketName,
      Key: key,
      Body: data,
      PartNumber: partNumber,
      UploadId: uploadId,
    };

    const uploadedFile = await this.s3.uploadPart(params).promise();

    return uploadedFile;
  }

  async createMultipartUpload(bucketName: string, key: string) {
    const params = {
      Bucket: bucketName,
      Key: key,
      ContentType: 'video/mp4',
      ACL: 'public-read',
    };

    return await this.s3.createMultipartUpload(params).promise();
  }

  async completeMultipartUpload(
    bucketName: string,
    key: string,
    uploadId: string,
    parts: AWS.S3.CompletedPart[],
  ) {
    const params = {
      Bucket: bucketName,
      Key: key,
      MultipartUpload: {
        Parts: parts,
      },
      UploadId: uploadId,
    };

    return await this.s3.completeMultipartUpload(params).promise();
  }

  async streamVideo(bucketName: string, key: string): Promise<any> {
    const params = {
      Bucket: bucketName,
      Key: key,
    };

    const stream = this.s3.getObject(params).createReadStream();
    return stream;
  }

  /** NEW FILE UPLOAD METHODS*/

  async uploadFiles(file): Promise<any | null> {
    if (!file || !file.buffer) {
      return null;
    }
    try {
      const partSize = 5 * 1024 * 1024;
      if (file.buffer.length <= partSize) {
        return await this.uploadFile(file);
      } else {
        console.log('large file');
        return await this.uploadVideo(file);
      }
    } catch (error) {
      console.error('S3 Upload Failed:', error.message);
      throw new Error(`S3 Upload Failed: ${error.message}`);
    }
  }

  async uploadPart(body) {
    const params = {
      Bucket: environment.DOS.BUCKET_NAME,
      Key: String(body.name),
      UploadId: body.uploadId,
      PartNumber: body.partNumber,
      Body: body.file,
    };

    return await this.s3.uploadPart(params).promise();
  }

  async completeMultiPart(body) {
    const params = {
      Bucket: environment.DOS.BUCKET_NAME,
      Key: String(body.name),
      UploadId: body.uploadId,
      MultipartUpload: {
        Parts: body.parts,
      },
    };

    return await this.s3.completeMultipartUpload(params).promise();
  }

  async uploadVideo(file) {
    if (!file || !file.buffer) {
      return null;
    }
    const bucket = environment.DOS.BUCKET_NAME;
    const key = `${generateIdentifier()}`;

    const uploadDetails = await this.createMultipartUpload(bucket, key);

    const chunkSize = 5 * 1024 * 1024; // 5MB chunks
    const numberOfParts = Math.ceil(file.size / chunkSize);

    const parts = [];

    for (let i = 0; i < numberOfParts; i++) {
      const start = i * chunkSize;

      const end = Math.min(start + chunkSize, file.size);

      const part = file.buffer.slice(start, end);

      const response = await this.uploadChunkToS3(
        bucket,
        key,
        part,
        i + 1,
        uploadDetails.UploadId,
      );
      parts.push({ PartNumber: i + 1, ETag: response.ETag });
    }
    await this.completeMultipartUpload(
      bucket,
      key,
      uploadDetails.UploadId,
      parts,
    );
    return `https://${environment.DOS.BUCKET_NAME}.${environment.DOS.SPACE_LINK}/${key}`;
  }

}
