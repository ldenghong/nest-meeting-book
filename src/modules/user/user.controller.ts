import { Body, Controller, Get, Inject, Post, Query } from '@nestjs/common';
import { UserService } from './user.service.js';
import { RegisterUserDto } from '../../dto/registerUser.dto.js';
import { EmailService } from '../email/email.service.js';
import { RedisService } from '../../common/redis/redis/redis.service.js';

@Controller('user')
export class UserController {
  @Inject(EmailService)
  private readonly emailService: EmailService;

  @Inject(RedisService)
  private readonly redisService: RedisService;

  constructor(private readonly userService: UserService) {}

  // 获取验证码
  @Get('register-captcha')
  async getRegisterCaptcha(@Query('address') address: string) {
    const code = Math.random().toString().slice(2, 8);

    await this.redisService.set(`captcha_${address}`, code, 5 * 60);

    await this.emailService.sendMail({
      to: address,
      subject: '注册验证码',
      html: `<p>你的注册验证码是 ${code}</p>`,
    });
    return '发送成功';
  }

  @Post('register')
  register(@Body() registerUser: RegisterUserDto) {
    return this.userService.register(registerUser);
  }
}
