import { Module, OnModuleInit } from '@nestjs/common';
import { Client } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'csv';
import * as util from 'util';

// Can't you tell I'm a c programmer lol

const RETRY_INTERVAL_MS = 5000; // 5 seconds
const RETRY_COUNT_MAX = 10;
const CSV_FILE_NAME = path.join(process.cwd(), 'uvic_rooms.csv');

const sleep = util.promisify(setTimeout);

/**
 * Parses the CSV file into an array of arrays (rows).
 * @param filePath The path to the CSV file.
 */
@Module({})
export class DbPopulateModule implements OnModuleInit {
    private readonly ROOM_CSV_PATH = 'data/initial-data.csv';
    
    private static async readCsvFile(filePath: string): Promise<string[][]> {
        console.log(`Reading room data from: ${filePath}`);
        const fileContent = await fs.promises.readFile(filePath, { encoding: 'utf-8' });
    
        // Parse the CSV
        const records: string[][] = await new Promise((resolve, reject) => {
            parse(fileContent, {
            }, (err, output) => {
                if (err) reject(err);
                else resolve(output);
            });
        });
        return records;
    }

    async onModuleInit() {
        let retries = 0;
    const dbConfig = {
        user: 'dev',
        host: 'host.docker.internal',
        database: 'bookings',
        password: 'dev',
        port: 5432,
    };

    while (retries < RETRY_COUNT_MAX) {
        let client: Client | null = null;
        try {
            client = new Client(dbConfig);
            await client.connect();
            console.log('Database connected');
            
            const csvFilePath = CSV_FILE_NAME
            const records = await DbPopulateModule.readCsvFile(csvFilePath);
            
            await client.query('BEGIN'); // Start transaction
            
            for (const row of records) {
                // Skip empty rows
                if (row.length === 0 || row.every(cell => !cell.trim())) {
                    continue;
                }

                const [name_and_type, , capacity_str, features_str, building, url] = row;
                
                if (!name_and_type) continue; // Skip if the primary field is empty

                const nameAndType = name_and_type.trim();
                
                // the worst regex I've ever made
                const match = nameAndType.match(/([A-Z ]+\s[A-Z0-9]+)\s*[-–]\s*([A-Za-z0-9 -]*)/);
                
                let room_name: string;
                let room_type: string;

                if (match && match[1] && match[2]) {
                    room_name = match[1].trim().toUpperCase();
                    room_type = match[2].trim().toLowerCase();
                } else {
                    room_name = nameAndType;
                    room_type = 'other';
                }

                // Basic parsing
                const capacity = parseInt(capacity_str.trim(), 10) || 0;
                const featuresList = features_str.split(';').map(f => f.trim()).filter(f => f.length > 0);
                const building_clean = building.trim().replace(/^of the /i, '').toLowerCase();
                const url_clean = url.trim();

                // Features.. way too verbose
                let num_projectors = 0;
                let num_document_cameras = 0;
                let has_computer = false;
                let has_webcam = false;
                let has_lecture_capture = false;
                let has_blackboard_capture = false;
                let has_podium = false;
                let has_room_speakers = false;
                let has_wireless_mic = false;
                let has_hdmi_connector = false;
                let has_vga_connector = false;
                let has_35mm_audio_connector = false;

                for (const feature of featuresList) {
                    const fLower = feature.toLowerCase();

                    // Projectors
                    if (fLower.includes('projector')) {
                        const matchProj = fLower.match(/(\d+)\s+digital\s+video\s+projector/);
                        num_projectors += matchProj ? parseInt(matchProj[1], 10) : 1;
                    }
                    // Document Cameras
                    if (fLower.includes('document camera')) {
                        const matchDocCam = fLower.match(/(\d+)\s+document\s+camera/);
                        num_document_cameras += matchDocCam ? parseInt(matchDocCam[1], 10) : 1;
                    }
                    
                    // Simpe Present/Absent features
                    if (fLower.includes('built-in classroom computer')) has_computer = true;
                    if (fLower.includes('webcam')) has_webcam = true;
                    if (fLower.includes('lecture capture')) has_lecture_capture = true;
                    if (fLower.includes('enhanced lecture capture')) has_blackboard_capture = true;
                    if (fLower.includes('podium')) has_podium = true;
                    if (fLower.includes('room speakers')) has_room_speakers = true;
                    if (fLower.includes('wireless mic')) has_wireless_mic = true;
                    if (fLower.includes('hdmi')) has_hdmi_connector = true;
                    if (fLower.includes('vga')) has_vga_connector = true;
                    if (fLower.includes('3.5mm audio') || fLower.includes('audio aux')) has_35mm_audio_connector = true;
                }

                // Enter records into table

                // TODO: Implement a CHECK/UPDATE logic here instead of always inserting
                // E.g., SELECT id FROM rooms WHERE name = $1; if exists, UPDATE, else INSERT.

                // Insert into rooms table
                const insertRoomQuery = `
                    INSERT INTO rooms (name, type, capacity, building, url)
                    VALUES ($1, $2, $3, $4, $5)
                    RETURNING id;
                `;
                const roomResult = await client.query(insertRoomQuery, [
                    room_name, room_type, capacity, building_clean, url_clean
                ]);
                const roomId = roomResult.rows[0].id;

                // Insert into room_tech table
                const insertTechQuery = `
                    INSERT INTO room_tech (room_id, num_projectors, num_document_cameras)
                    VALUES ($1, $2, $3);
                `;
                await client.query(insertTechQuery, [roomId, num_projectors, num_document_cameras]);

                // Insert into room_av table
                const insertAvQuery = `
                    INSERT INTO room_av (room_id, has_computer, has_webcam, has_lecture_capture, has_blackboard_capture, has_podium, has_room_speakers, has_wireless_mic)
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8);
                `;
                await client.query(insertAvQuery, [
                    roomId, has_computer, has_webcam, has_lecture_capture, has_blackboard_capture, has_podium, has_room_speakers, has_wireless_mic
                ]);

                // Insert into room_connector_types table
                const insertConnectorQuery = `
                    INSERT INTO room_connector_types (room_id, has_hdmi_connector, has_vga_connector, has_35mm_audio_connector)
                    VALUES ($1, $2, $3, $4);
                `;
                await client.query(insertConnectorQuery, [
                    roomId, has_hdmi_connector, has_vga_connector, has_35mm_audio_connector
                ]);
            }

            await client.query('COMMIT');
            console.log('Database populated successfully');
            return;
        } catch (error) {
            console.error(`Attempt ${retries + 1} failed. Retrying in ${RETRY_INTERVAL_MS / 1000}s...`);
            console.error(error instanceof Error ? error.message : String(error));
            
            if (client) {
                try {
                    await client.query('ROLLBACK');
                    console.log('Transaction rolled back');
                } catch (rollbackError) {
                    console.error('Error during transaction rollback:', rollbackError);
                }
            }
            
            retries++;
            await sleep(RETRY_INTERVAL_MS);
            
            if (retries >= RETRY_COUNT_MAX) {
                console.error('Exceeded max retries; database population failed');
            }
        } finally {
            if (client) {
                await client.end();
            }
        }
    }   
    }
}
