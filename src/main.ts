import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import helmet from 'helmet';
import { TimeoutInterceptor } from './common/interceptors/timeout.interceptor';
import { ExceptionFilter } from './common/interceptors/exceptionFilter.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true });
  if (process.env.NODE_ENV === 'production') {
    app.use(helmet());
  }

  // Use NestJS interceptor
  app.useGlobalInterceptors(new TimeoutInterceptor());

  // Use custom filter to handle timeout exceptions
  app.useGlobalFilters(new ExceptionFilter());

  await app.listen(3000);
}
bootstrap();
