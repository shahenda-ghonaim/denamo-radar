import path from 'node:path';
import { Module } from '@nestjs/common';
import { AuthorizationModule } from '@nestjs/authorization';
import { createObserveModule } from '@nestjs/observe';
import { AcceptLanguageResolver, I18nModule } from 'nestjs-i18n';
import { PrismaModule } from './prisma/prisma.module.js';
import { UsersModule } from './users/users.module.js';
import { RolesModule } from './roles/roles.module.js';
import { AuthModule } from './auth/auth.module.js';
import { PermissionsModule } from './auth/permissions/permissions.module.js';
import { DepartmentsModule } from './departments/departments.module.js';
import { MasterDataModule } from './master-data/master-data.module.js';
import { NotificationsModule } from './notifications/notifications.module.js';
import { RequestsModule } from './requests/requests.module.js';
import { AiModule } from './ai/ai.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'denamo-radar',
    }),
    I18nModule.forRoot({
      fallbackLanguage: 'en',
      loaderOptions: {
        path: path.join(import.meta.dirname, 'auth/i18n/'),
        watch: process.env.NODE_ENV !== 'production',
      },
      resolvers: [AcceptLanguageResolver],
    }),
    PrismaModule,
    // Route checks use @Can() and are enforced per controller, after
    // JwtAuthGuard sets request.user. Routes without @Can() are not affected.
    AuthorizationModule.forRoot({ globalGuard: false }),
    PermissionsModule,
    UsersModule,
    RolesModule,
    AuthModule,
    DepartmentsModule,
    MasterDataModule,
    NotificationsModule,
    RequestsModule,
    AiModule,
  ],
})
export class AppModule {}
