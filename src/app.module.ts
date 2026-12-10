import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { initModules } from './common/utils/index.js';
import { UserModule } from './modules/user/user.module.js';
import { RedisModule } from './common/redis/redis/redis.module.js';
import { EmailModule } from './modules/email/email.module.js';

@Module({
  imports: [...initModules, UserModule, RedisModule, EmailModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
