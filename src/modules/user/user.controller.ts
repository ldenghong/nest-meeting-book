import {
  BadRequestException,
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  Inject,
  ParseIntPipe,
  Post,
  Query,
  UnauthorizedException,
} from '@nestjs/common';
import { UserService } from './user.service.js';
import { RegisterUserDto } from '../../dto/registerUser.dto.js';
import { EmailService } from '../email/email.service.js';
import { RedisService } from '../../common/redis/redis/redis.service.js';
import { LoginUserDto } from '../../dto/login-user.dto.js';
import { LoginUserVo } from '../../vo/login-user.vo.js';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import {
  generateParseIntPipe,
  generateToken,
} from '../../common/utils/utils.js';
import {
  RequireLogin,
  UserInfo,
} from '../../decorator/custom.decorator.ts.decorator.js';
import { UserDetailVo } from '../../vo/user-info.vo.js';
import { UpdateUserPasswordDto } from '../../dto/update-user-password.dto.js';
import { UpdateUserDto } from '../../dto/udpate-user.dto.js';

@Controller('user')
export class UserController {
  @Inject(EmailService)
  private readonly emailService: EmailService;

  @Inject(RedisService)
  private readonly redisService: RedisService;

  @Inject(JwtService)
  private readonly jwtService: JwtService;

  @Inject(ConfigService)
  private readonly configService: ConfigService;

  constructor(private readonly userService: UserService) {}

  @Get('init-data')
  async initData() {
    await this.userService.initData();
    return '初始化成功 done';
  }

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
  // 注册
  @Post('register')
  register(@Body() registerUser: RegisterUserDto) {
    return this.userService.register(registerUser);
  }

  // 登录
  @Post('login')
  async userLogin(@Body() loginUser: LoginUserDto): Promise<LoginUserVo> {
    console.log(loginUser);
    const vo = await this.userService.login(loginUser, false);

    const { access_token, refresh_token } = generateToken(
      vo.userInfo,
      this.jwtService,
      this.configService,
    );
    vo.accessToken = access_token;

    vo.refreshToken = refresh_token;
    return vo;
  }

  // 管理端登录
  @Post('admin/login')
  async adminLogin(@Body() loginUser: LoginUserDto): Promise<LoginUserVo> {
    console.log(loginUser);
    const vo = await this.userService.login(loginUser, true);

    const { access_token, refresh_token } = generateToken(
      vo.userInfo,
      this.jwtService,
      this.configService,
    );
    vo.accessToken = access_token;
    vo.refreshToken = refresh_token;
    return vo;
  }

  // 刷新token
  @Get('refresh')
  async refresh(@Query('refreshToken') refreshToken: string) {
    try {
      const data = this.jwtService.verify(refreshToken);

      // 查询是否存在，如果不存在在service中处理报错
      const user = await this.userService.findUserById(data.userId, false);

      const { access_token, refresh_token } = generateToken(
        user,
        this.jwtService,
        this.configService,
      );

      return {
        access_token,
        refresh_token,
      };
    } catch (e) {
      throw new UnauthorizedException('token 已失效，请重新登录');
    }
  }

  // 后台的refresh token
  @Get('admin/refresh')
  async adminRefresh(@Query('refreshToken') refreshToken: string) {
    try {
      const data = this.jwtService.verify(refreshToken);
      // 查询是否存在，如果不存在在service中处理报错
      const user = await this.userService.findUserById(data.userId, true);

      const { access_token, refresh_token } = generateToken(
        user,
        this.jwtService,
        this.configService,
      );

      return {
        access_token,
        refresh_token,
      };
    } catch (e) {
      throw new UnauthorizedException('token 已失效，请重新登录');
    }
  }

  @Get('info')
  @RequireLogin()
  async info(@UserInfo('userId') userId: number): Promise<UserDetailVo> {
    const user = await this.userService.findUserDetailById(userId);
    const vo = new UserDetailVo();
    vo.id = user.id;
    vo.email = user.email;
    vo.username = user.username;
    vo.headPic = user.headPic;
    vo.phoneNumber = user.phoneNumber;
    vo.nickName = user.nickName;
    vo.createTime = user.createTime;
    vo.isFrozen = user.isFrozen;

    return vo;
  }

  /**
   * 更新密码
   * @param userId 用户id
   * @param passwordDto 更新密码dto
   * @returns 更新成功
   */
  @Post(['update_password', 'admin/update_password'])
  @RequireLogin()
  async updatePassword(
    @UserInfo('userId') userId: number,
    @Body() passwordDto: UpdateUserPasswordDto,
  ) {
    return await this.userService.updatePassword(userId, passwordDto);
  }

  /**
   * 更新密码验证码
   * @param address 邮箱
   * @returns 发送成功
   */
  @Get('update_password/captcha')
  async updatePasswordCaptcha(@Query('address') address: string) {
    const code = Math.random().toString().slice(2, 8);

    await this.redisService.set(
      `update_password_captcha_${address}`,
      code,
      10 * 60,
    );

    await this.emailService.sendMail({
      to: address,
      subject: '更改密码验证码',
      html: `<p>你的更改密码验证码是 ${code}</p>`,
    });
    return '发送成功';
  }

  /**
   * 更新用户信息
   * @param userId 用户id
   * @param updateUserDto 更新用户信息dto
   * @returns 更新成功
   */
  @Post(['update', 'admin/update'])
  @RequireLogin()
  async update(
    @UserInfo('userId') userId: number,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return await this.userService.update(userId, updateUserDto);
  }

  /**
   * 发送更新用户信息验证码
   * @param address 邮箱
   * @returns 发送成功
   */
  @Get('update/captcha')
  async updateCaptcha(@Query('address') address: string) {
    const code = Math.random().toString().slice(2, 8);

    await this.redisService.set(
      `update_user_captcha_${address}`,
      code,
      10 * 60,
    );

    await this.emailService.sendMail({
      to: address,
      subject: '更改用户信息验证码',
      html: `<p>你的验证码是 ${code}</p>`,
    });
    return '发送成功';
  }

  /**
   * 冻结用户
   * @param userId 用户id
   * @returns
   */
  @Get('freeze')
  async freeze(@Query('id') userId: number) {
    await this.userService.freezeUserById(userId);
    return 'success';
  }

  /**
   * 获取用户列表
   * @param pageNo 页码
   * @param pageSize 每页数量
   * @returns 用户列表
   */
  @Get('list')
  async list(
    @Query('pageNo', new DefaultValuePipe(1), generateParseIntPipe('pageNo'))
    pageNo: number,
    @Query(
      'pageSize',
      new DefaultValuePipe(10),
      generateParseIntPipe('pageSize'),
    )
    pageSize: number,
    @Query('username') username: string,
    @Query('nickName') nickName: string,
    @Query('email') email: string,
  ) {
    return await this.userService.findUsersByPage(
      username,
      nickName,
      email,
      pageNo,
      pageSize,
    );
  }
}
