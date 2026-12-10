import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Permission } from '../../entitys/permission.entity.js';
import { Role } from '../../entitys/role.entity.js';
import { User } from '../../entitys/user.entity.js';

export function initTypeOrm() {
  return TypeOrmModule.forRootAsync({
    imports: [ConfigModule],
    inject: [ConfigService],
    useFactory: (configService: ConfigService) => ({
      type: 'mysql',
      host: configService.get<string>('MYSQL_HOST', 'localhost'),
      port: Number(configService.get<string>('MYSQL_PORT', '3306')),
      username: configService.get<string>('MYSQL_USER', 'ldengh'),
      password: configService.get<string>('MYSQL_PASSWORD', '123456'),
      database: configService.get<string>('MYSQL_DATABASE', 'meeting-system'),
      // autoLoadEntities: true,
      entities: [Permission, Role, User],
      synchronize:
        configService.get<string>('MYSQL_SYNCHRONIZE', 'true') === 'true',
      extra: {
        allowPublicKeyRetrieval: true,
      },
    }),
  });
}
