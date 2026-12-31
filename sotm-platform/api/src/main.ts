import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { configureApp } from "./app.setup";
import * as dotenv from "dotenv";
dotenv.config();

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  // On the church server LISTEN_HOST is 127.0.0.1 (ecosystem.config.js), so
  // the API can only be reached through the web server.
  const port = process.env.PORT ?? 3001;
  const host = process.env.LISTEN_HOST;
  if (host) await app.listen(port, host);
  else await app.listen(port);
}
void bootstrap();
