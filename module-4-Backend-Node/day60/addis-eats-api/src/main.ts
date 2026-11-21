
import { NestFactory } from "@nestjs/core";
import { ValidationPipe, VersioningType } from "@nestjs/common";
import { Logger } from "nestjs-pino";
import {
  DocumentBuilder,
  SwaggerModule,
} from "@nestjs/swagger";
import { writeFileSync } from "fs";

import { AppModule } from "./app.module";
import { AllExceptionsFilter } from "./common/filters/all-exceptions.filter";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  app.useLogger(app.get(Logger));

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

  const swaggerConfig = new DocumentBuilder()
    .setTitle("Addis Eats API")
    .setDescription(
      "API for browsing restaurants and dishes, creating food orders, tracking order status, and managing restaurant operations. Prices are represented in whole santim (100 santim = 1 ETB)."
    )
    .setVersion("1.0")
    .addTag("Orders", "Create and manage customer orders")
    .addTag("Restaurants", "Browse and manage restaurants")
    .addTag("Dishes", "Browse and manage restaurant dishes")
    .addApiKey(
      {
        type: "apiKey",
        name: "x-api-key",
        in: "header",
        description: "API key required by protected endpoints",
      },
      "api-key",
    )
    .build();

  const document = SwaggerModule.createDocument(
    app,
    swaggerConfig,
  );

  // Export the OpenAPI document when requested.
  if (process.env.EXPORT_OPENAPI === "1") {
    writeFileSync(
      "openapi.json",
      JSON.stringify(document, null, 2),
    );

    console.log("OpenAPI document exported to openapi.json");

    await app.close();
    return;
  }

  // Swagger is available only outside production.
  if (process.env.NODE_ENV !== "production") {
    SwaggerModule.setup("docs", app, document, {
      swaggerOptions: {
        persistAuthorization: true,
      },
    });
  }

  await app.listen(process.env.PORT ?? 3000);
}

bootstrap();
