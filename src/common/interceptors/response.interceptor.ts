import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, map } from 'rxjs';
import { buildResponse } from '../utils/response.utils';
import { ResponseMessageKey } from '../decorators/response.decorator';

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T> {
  constructor(private reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const responseMessage =
      this.reflector.get<string>(ResponseMessageKey, context.getHandler()) ??
      null;

    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    return next.handle().pipe(
      map((data) => {
        // Skip for webhook
        if (request.url.includes('korapay/hook')) return data;

        // const message =
        //   request.url.includes('/bill/') ||
        //   request.url.includes('/transaction/')
        //     ? (data?.response_description ?? responseMessage)
        //     : (responseMessage ?? data?.response_description);

        const message = responseMessage ?? data?.response_description ?? null;

        return buildResponse(
          response.statusCode === 200 || response.statusCode === 201,
          data,
          message ?? null,
          response.statusCode,
        );
      }),
    );
  }
}
