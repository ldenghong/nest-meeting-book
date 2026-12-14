import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty } from 'class-validator';

export class UpdateUserDto {
  @ApiProperty({
    description: '头像',
    example: 'https://example.com/head.jpg',
    required: false,
  })
  headPic: string;

  @ApiProperty({
    description: '昵称',
    example: '张三',
    required: false,
  })
  nickName: string;

  @ApiProperty({
    description: '邮箱',
    example: '772372756@qq.com',
  })
  @IsNotEmpty({
    message: '邮箱不能为空',
  })
  @IsEmail(
    {},
    {
      message: '不是合法的邮箱格式',
    },
  )
  email: string;

  @ApiProperty({
    description: '邮箱验证码',
    example: '123456',
  })
  @IsNotEmpty({
    message: '验证码不能为空',
  })
  captcha: string;
}
