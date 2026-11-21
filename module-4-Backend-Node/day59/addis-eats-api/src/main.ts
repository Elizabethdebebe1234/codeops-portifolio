import { AllExceptionsFilter } from "./common/filters/all-exceptions.filter";
import {
  NestFactory,
} from "@nestjs/core";

import {
  ValidationPipe,
  VersioningType,
} from "@nestjs/common";

import { AppModule } from "./app.module";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix("api");

  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: "1",
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: false,
      },
      stopAtFirstError: false,
      disableErrorMessages: false,
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());

  app.enableCors();

  await app.listen(process.env.PORT ?? 3000);
}

bootstrap();