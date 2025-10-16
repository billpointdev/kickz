import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  RequestTimeoutException,
} from '@nestjs/common';
import { Observable, throwError, TimeoutError } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';

@Injectable()
export class TimeoutInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      timeout(50000), // ⏰ wait up to 50 seconds
      catchError((err) => {
        if (err instanceof TimeoutError) {
          // If the request took too long
          return throwError(() => new RequestTimeoutException());
        }
        // Pass through other errors
        return throwError(() => err);
      }),
    );
  }
}
