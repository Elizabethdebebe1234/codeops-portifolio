import { Module } from '@nestjs/common';
import { MAILER } from './mailer.constants';
import { ConsoleMailerService } from './console-mailer.service';
import { SmtpMailerService } from './smtp-mailer.service';

@Module({
  providers: [
    {
      provide: MAILER,
      useFactory: () => {
        if (process.env.NODE_ENV === 'production') {
          return new SmtpMailerService();
        }

        return new ConsoleMailerService();
      },
    },
  ],
  exports: [MAILER],
})
export class MailerModule {}