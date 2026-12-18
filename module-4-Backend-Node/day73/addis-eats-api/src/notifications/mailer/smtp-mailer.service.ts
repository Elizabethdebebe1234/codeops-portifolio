
import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import type { MailerService, SendMailInput } from './mailer.interface';

@Injectable()
export class SmtpMailerService implements MailerService {
  private readonly logger = new Logger(SmtpMailerService.name);
  private readonly transporter: Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async send(input: SendMailInput): Promise<void> {
    const [name, domain] = input.to.split('@');
    const maskedEmail = domain ? `${name[0]}***@${domain}` : '***';

    await this.transporter.sendMail({
      from: process.env.MAIL_FROM,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
      messageId: input.idempotencyKey,
    });

    this.logger.log(`Email sent to ${maskedEmail}`);
  }
}
