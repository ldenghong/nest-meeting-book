import { ConfigModule } from '@nestjs/config';

export function initConfig() {
  const environment = process.env.NODE_ENV ?? 'development';

  return ConfigModule.forRoot({
    isGlobal: true,
    envFilePath: [`.env.${environment}`, '.env'],
    cache: true,
  });
}
