import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, Transporter } from 'nodemailer';
import { SendMailDto } from '../../types/email.type..js';

@Injectable()
export class EmailService {
  private transporter: Transporter;
  constructor(private readonly configService: ConfigService) {
    this.transporter = createTransport({
      host: this.configService.get('EMAIL_HOST'),
      port: this.configService.get('EMAIL_PORT'),
      secure: this.configService.get<string>('EMAIL_SECURE') === 'true',
      auth: {
        user: this.configService.get('EMAIL_USER'),
        pass: this.configService.get('EMAIL_PASSWORD'),
      },
    });
  }

  async sendMail({ to, subject, html, title }: SendMailDto) {
    await this.transporter.sendMail({
      from: {
        name: title || '会议室预定系统',
        address: this.configService.get('EMAIL_USER'),
      },
      to,
      subject,
      html,
    });
  }
}
