import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FormatResponseInterceptor } from './interceptor/format-response.interceptor.js';
import { InvokeRecordInterceptor } from './interceptor/invoke-record.interceptor.js';
import { UnloginFilter } from './filter/unlogin.filter.js';
import { CustomExceptionFilter } from './filter/custom-exception.filter.js';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  // 全局管道
  app.useGlobalPipes(new ValidationPipe());
  // 全局响应拦截器
  app.useGlobalInterceptors(new FormatResponseInterceptor());
  // 全局调用记录拦截器
  app.useGlobalInterceptors(new InvokeRecordInterceptor());
  // 全局异常过滤器
  app.useGlobalFilters(new UnloginFilter());
  // 全局异常过滤器
  app.useGlobalFilters(new CustomExceptionFilter());

  const config = new DocumentBuilder()
    .setTitle('会议室预订系统')
    .setDescription('api 接口文档')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('doc', app, document);
  const configService = app.get(ConfigService);
  await app.listen(configService.get<number>('PORT') ?? 3000);
}
await bootstrap();
