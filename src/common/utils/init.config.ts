import { ConfigModule } from '@nestjs/config';

export function initConfig() {
  const environment = process.env.NODE_ENV ?? 'development';

  return ConfigModule.forRoot({
    isGlobal: true,
    // 因为.env移动到了src文件夹下，所以需要指定路径才能找到.env文件
    // 否则会报错：Error: Config file not found: .env
    // 所以需要指定路径：src/.env.${environment}
    // 并且为什么一定要移动到src文件夹内容，因为nestjs默认会从src文件夹下查找.env文件
    envFilePath: [`src/.env.${environment}`, 'src/.env'],
    cache: true,
  });
}
