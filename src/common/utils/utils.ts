import * as crypto from 'crypto';
import { UserInfo } from '../../vo/login-user.vo.js';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { BadRequestException, ParseIntPipe } from '@nestjs/common';

export function md5(str: string) {
  const hash = crypto.createHash('md5');
  hash.update(str);
  return hash.digest('hex');
}

// generateToken 实际只用到 id/username/roles/permissions，
// 约束只要求这些字段：id 必填，其余可选。这样传完整 UserInfo 或只传 { id } 都能通过

export function generateToken<
  T extends Pick<UserInfo, 'id' | 'username' | 'roles' | 'permissions'>,
>(user: T, jwtService: JwtService, configService: ConfigService) {
  const access_token = jwtService.sign(
    {
      userId: user.id,
      username: user.username,
      roles: user.roles,
      permissions: user.permissions,
    },
    {
      expiresIn: configService.get('JWT_ACCESS_TOKEN_EXPIRES_TIME') || '30m',
    },
  );

  const refresh_token = jwtService.sign(
    {
      userId: user.id,
    },
    {
      expiresIn: configService.get('JWT_REFRESH_TOKEN_EXPIRES_TIME') || '7d',
    },
  );
  return {
    access_token,
    refresh_token,
  };
}

// 生成 ParseIntPipe 实例
export function generateParseIntPipe(name: string) {
  return new ParseIntPipe({
    exceptionFactory() {
      throw new BadRequestException(name + ' 应该传数字');
    },
  });
}
