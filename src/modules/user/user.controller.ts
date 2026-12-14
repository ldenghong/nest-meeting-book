import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  Inject,
  Post,
  Query,
  UnauthorizedException,
} from '@nestjs/common';
import { UserService } from './user.service.js';
import { RegisterUserDto } from '../../dto/registerUser.dto.js';
import { EmailService } from '../email/email.service.js';
import { RedisService } from '../../common/redis/redis/redis.service.js';
import { LoginUserDto } from '../../dto/login-user.dto.js';
import { LoginUserVo, TokenVo } from '../../vo/login-user.vo.js';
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
import { UserDetailVo, UserListVo } from '../../vo/user-info.vo.js';
import { UpdateUserPasswordDto } from '../../dto/update-user-password.dto.js';
import { UpdateUserDto } from '../../dto/udpate-user.dto.js';
import {
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('用户管理模块')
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

  @ApiOperation({
    summary: '初始化数据',
    description: '初始化角色、权限、管理员等基础数据',
  })
  @ApiOkResponse({ description: '初始化成功', type: String })
  @Get('init-data')
  async initData() {
    await this.userService.initData();
    return '初始化成功 done';
  }

  // 获取验证码
  @ApiOperation({
    summary: '获取注册验证码',
    description: '向指定邮箱发送注册验证码，验证码有效期 5 分钟',
  })
  @ApiQuery({
    name: 'address',
    type: String,
    description: '接收验证码的邮箱',
    required: true,
    example: '772372756@qq.com',
  })
  @ApiOkResponse({ description: '发送成功', type: String })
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
  @ApiOperation({
    summary: '用户注册',
    description: '通过邮箱验证码注册普通用户',
  })
  @ApiBody({ type: RegisterUserDto, description: '注册参数' })
  @ApiCreatedResponse({ description: '注册成功', type: String })
  @Post('register')
  register(@Body() registerUser: RegisterUserDto) {
    return this.userService.register(registerUser);
  }

  // 登录
  @ApiOperation({
    summary: '用户登录',
    description: '普通用户登录，返回用户信息及 accessToken、refreshToken',
  })
  @ApiBody({ type: LoginUserDto, description: '登录参数' })
  @ApiCreatedResponse({ description: '登录成功', type: LoginUserVo })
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
  @ApiOperation({
    summary: '管理员登录',
    description: '管理端登录，仅管理员账号可登录',
  })
  @ApiBody({ type: LoginUserDto, description: '登录参数' })
  @ApiCreatedResponse({ description: '登录成功', type: LoginUserVo })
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
  @ApiOperation({
    summary: '刷新用户 token',
    description: '通过 refreshToken 换取新的 accessToken 与 refreshToken',
  })
  @ApiQuery({
    name: 'refreshToken',
    type: String,
    description: '刷新令牌',
    required: true,
  })
  @ApiOkResponse({ description: '刷新成功', type: TokenVo })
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
  @ApiOperation({
    summary: '刷新管理员 token',
    description: '管理端通过 refreshToken 换取新的 token',
  })
  @ApiQuery({
    name: 'refreshToken',
    type: String,
    description: '刷新令牌',
    required: true,
  })
  @ApiOkResponse({ description: '刷新成功', type: TokenVo })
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

  @ApiOperation({
    summary: '获取当前登录用户信息',
    description: '根据登录 token 中的 userId 查询用户详情',
  })
  @ApiBearerAuth()
  @ApiOkResponse({ description: '查询成功', type: UserDetailVo })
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
  @ApiOperation({
    summary: '更新密码',
    description: '普通用户与管理员通用的修改密码接口，需邮箱验证码校验',
  })
  @ApiBearerAuth()
  @ApiBody({ type: UpdateUserPasswordDto, description: '修改密码参数' })
  @ApiCreatedResponse({ description: '修改密码成功', type: String })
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
  @ApiOperation({
    summary: '获取修改密码验证码',
    description: '向指定邮箱发送修改密码验证码，有效期 10 分钟',
  })
  @ApiQuery({
    name: 'address',
    type: String,
    description: '接收验证码的邮箱',
    required: true,
    example: '772372756@qq.com',
  })
  @ApiOkResponse({ description: '发送成功', type: String })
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
  @ApiOperation({
    summary: '更新用户信息',
    description: '普通用户与管理员通用的更新资料接口，需邮箱验证码校验',
  })
  @ApiBearerAuth()
  @ApiBody({ type: UpdateUserDto, description: '更新用户信息参数' })
  @ApiCreatedResponse({ description: '修改用户信息成功', type: String })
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
  @ApiOperation({
    summary: '获取更新用户信息验证码',
    description: '向指定邮箱发送更新资料验证码，有效期 10 分钟',
  })
  @ApiQuery({
    name: 'address',
    type: String,
    description: '接收验证码的邮箱',
    required: true,
    example: '772372756@qq.com',
  })
  @ApiOkResponse({ description: '发送成功', type: String })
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
  @ApiOperation({
    summary: '冻结用户',
    description: '根据用户 id 冻结指定用户',
  })
  @ApiQuery({
    name: 'id',
    type: Number,
    description: '用户 id',
    required: true,
    example: 1,
  })
  @ApiOkResponse({ description: '冻结成功', type: String })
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
  @ApiOperation({
    summary: '分页查询用户列表',
    description: '支持按用户名、昵称、邮箱模糊筛选',
  })
  @ApiQuery({
    name: 'pageNo',
    type: Number,
    description: '页码，默认 1',
    required: false,
    example: 1,
  })
  @ApiQuery({
    name: 'pageSize',
    type: Number,
    description: '每页数量，默认 10',
    required: false,
    example: 10,
  })
  @ApiQuery({
    name: 'username',
    type: String,
    description: '用户名（模糊匹配）',
    required: false,
  })
  @ApiQuery({
    name: 'nickName',
    type: String,
    description: '昵称（模糊匹配）',
    required: false,
  })
  @ApiQuery({
    name: 'email',
    type: String,
    description: '邮箱（模糊匹配）',
    required: false,
  })
  @ApiOkResponse({ description: '查询成功', type: UserListVo })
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
