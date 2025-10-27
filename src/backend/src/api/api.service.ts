import { Injectable, Inject, Logger } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { Pool } from 'pg';
import { PG_POOL } from '../db-access/db-access.module';

@Injectable()
export class ApiService {

    private readonly logger = new Logger(ApiService.name);
    constructor(@Inject(PG_POOL) private readonly pool: Pool) { }

    async generateApiKey(userId: string): Promise<{ apiKey: string }> {
        // Generate a secure 32-byte API key (hex-encoded)
        const apiKey = randomBytes(32).toString('hex');

        const result = (await this.pool.query(`
            UPDATE 
                users
            SET 
                api_key = $1
            WHERE 
                id = $2
            RETURNING *;
        `, [apiKey, userId]));

        if (result.rowCount === 0) {
            this.logger.warn(`User with ID ${userId} not found when generating API key.`);
            throw new Error('User not found');
        }

        this.logger.log(`Generated API key for user ${userId}`);

        return { apiKey: result.rows[0].api_key };
    }

    async hasApiKey(userId: string): Promise<{ hasKey: boolean }> {
        const result = await this.pool.query(`
            SELECT api_key
            FROM users
            WHERE id = $1;
        `, [userId]);

        if (result.rowCount === 0) {
            this.logger.warn(`User with ID ${userId} not found when checking API key.`);
            throw new Error('User not found');
        }

        const hasKey = result.rows[0].api_key !== null;

        this.logger.log(`Check: User ${userId}  has API Key = ${hasKey}`);
        return { hasKey: hasKey };
    }

    async deleteApiKey(userId: string): Promise<{ revoked: boolean }> {
        const result = await this.pool.query(`
            UPDATE 
                users
            SET 
                api_key = NULL
            WHERE 
                id = $1
            RETURNING *;
        `, [userId]);
        
        if (result.rowCount === 0) {
            this.logger.warn(`User with ID ${userId} not found when deleting API key.`);
            throw new Error('User not found');
        }
        this.logger.log(`Revoked API key for user ${userId}`);
        
        return { revoked: true };
    }
}