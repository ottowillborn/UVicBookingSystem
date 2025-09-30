// One db pool so changes are localized to this file.
import { Module } from '@nestjs/common';
import { Pool } from 'pg';

export const PG_POOL = Symbol('PG_POOL');

@Module({
  providers: [
    {
      provide: PG_POOL,
      useFactory: () =>
        new Pool({
            host: process.env.DB_HOST || 'db',
            port: Number(process.env.DB_PORT ?? 5432),
            user: process.env.DB_USER || 'dev',
            password: process.env.DB_PASSWORD || 'dev',
            database: process.env.DB_NAME || 'bookings',
        }),
    },
  ],
  exports: [PG_POOL],
})
export class DbAccessModule {}