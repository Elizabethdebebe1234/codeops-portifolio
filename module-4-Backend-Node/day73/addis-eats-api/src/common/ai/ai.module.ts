
import { Module } from '@nestjs/common';
import { AI_SERVICE } from './ai.constants';
import { FakeAiService } from './fake-ai.service';
import { OpenAiService } from './openai.service';

@Module({
  providers: [
    FakeAiService,
    OpenAiService,
    {
      provide: AI_SERVICE,
      useFactory: (
        fakeAiService: FakeAiService,
        openAiService: OpenAiService,
      ) => {
        if (process.env.OPENAI_API_KEY?.trim()) {
          return openAiService;
        }

        return fakeAiService;
      },
      inject: [FakeAiService, OpenAiService],
    },
  ],
  exports: [AI_SERVICE],
})
export class AiModule {}
