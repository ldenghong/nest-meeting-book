import { Controller, Get, SetMetadata } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service.js';

@ApiTags('默认接口')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @ApiOperation({ summary: '获取欢迎语' })
  @ApiOkResponse({ description: '成功', type: String })
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @ApiOperation({
    summary: '权限校验示例接口',
    description: '需要登录且拥有 ddd 权限才能访问',
  })
  @ApiOkResponse({ description: '成功', type: String })
  @Get('aaa')
  @SetMetadata('require-login', true)
  @SetMetadata('require-permission', ['ddd'])
  aaaa() {
    return 'aaa';
  }

  @ApiOperation({ summary: '公开接口示例' })
  @ApiOkResponse({ description: '成功', type: String })
  @Get('bbb')
  bbb() {
    return 'bbb';
  }
}
