import { ApiProperty } from '@nestjs/swagger';
import { Permission } from '../entitys/permission.entity.js';

export class UserInfo {
  @ApiProperty({ description: '用户 id', example: 1 })
  id: number;

  @ApiProperty({ description: '用户名', example: 'zhangsan' })
  username: string;

  @ApiProperty({ description: '昵称', example: '张三' })
  nickName: string;

  @ApiProperty({ description: '邮箱', example: '772372756@qq.com' })
  email: string;

  @ApiProperty({ description: '头像', example: 'https://example.com/head.jpg' })
  headPic: string;

  @ApiProperty({ description: '手机号', example: '13800000000' })
  phoneNumber: string;

  @ApiProperty({ description: '是否被冻结', example: false })
  isFrozen: boolean;

  @ApiProperty({ description: '是否是管理员', example: false })
  isAdmin: boolean;

  @ApiProperty({ description: '创建时间戳', example: 1734172800000 })
  createTime: number;

  @ApiProperty({
    description: '角色列表',
    type: [String],
    example: ['普通用户'],
  })
  roles: string[];

  @ApiProperty({ description: '权限列表', type: () => [Permission] })
  permissions: Permission[];
}

export class LoginUserVo {
  @ApiProperty({ description: '用户信息', type: () => UserInfo })
  userInfo: UserInfo;

  @ApiProperty({ description: '访问令牌（access token）' })
  accessToken: string;

  @ApiProperty({ description: '刷新令牌（refresh token）' })
  refreshToken: string;
}

export class TokenVo {
  @ApiProperty({ description: '访问令牌（access token）' })
  access_token: string;

  @ApiProperty({ description: '刷新令牌（refresh token）' })
  refresh_token: string;
}
