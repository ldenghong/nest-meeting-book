import { ApiProperty } from '@nestjs/swagger';

export class UserDetailVo {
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

  @ApiProperty({ description: '创建时间', type: Date })
  createTime: Date;
}

export class UserListItemVo {
  @ApiProperty({ description: '用户 id', example: 1 })
  id: number;

  @ApiProperty({ description: '头像', nullable: true })
  headPic: string;

  @ApiProperty({ description: '昵称', example: '李四' })
  nickName: string;

  @ApiProperty({ description: '邮箱', example: 'yy@yy.com' })
  email: string;

  @ApiProperty({ description: '手机号', nullable: true })
  phoneNumber: string;

  @ApiProperty({ description: '是否被冻结', example: false })
  isFrozen: boolean;

  @ApiProperty({ description: '创建时间', type: Date })
  createTime: Date;
}

export class UserListVo {
  @ApiProperty({ description: '用户列表', type: () => [UserListItemVo] })
  users: UserListItemVo[];

  @ApiProperty({ description: '总条数', example: 2 })
  totalCount: number;
}
