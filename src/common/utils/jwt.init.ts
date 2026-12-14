import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

export function initJwt() {
  return JwtModule.registerAsync({
    global: true,
    useFactory: (configService: ConfigService) => ({
      secret: configService.get<string>('JWT_SECRET'),
      signOptions: { expiresIn: '1h' },
    }),
    inject: [ConfigService],
  });
}
