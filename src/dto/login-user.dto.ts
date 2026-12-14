import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class LoginUserDto {
  @ApiProperty({
    description: '用户名',
    example: 'zhangsan',
  })
  @IsNotEmpty({
    message: '用户名不能为空',
  })
  username: string;

  @ApiProperty({
    description: '密码（不少于 6 位）',
    example: '123456',
  })
  @IsNotEmpty({
    message: '密码不能为空',
  })
  password: string;
}
