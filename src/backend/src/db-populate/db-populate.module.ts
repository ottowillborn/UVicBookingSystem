import { Module, OnModuleInit } from '@nestjs/common';
import { Client } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'csv';
import * as util from 'util';

/**
 * Responsible for populating the database with room and room tech/av records.
 * Runs method `onModuleInit` on server start.
 */
@Module({})
export class DbPopulateModule implements OnModuleInit {
    private static RETRY_INTERVAL_MS = 5000; // 5 seconds
    private static RETRY_COUNT_MAX = 10;
    private static CSV_FILE_NAME = path.join(process.cwd(), 'uvic_rooms.csv');
    private static sleep = util.promisify(setTimeout);

    /**
     * Parses a `.csv` file as a 2d array of strings.
     * @param filePath 
     * @returns 2d array of strings: First index is the row, second index is the column.
     */
    private static async readCsvFile(filePath: string): Promise<string[][]> {
        console.log(`Reading room data from: ${filePath}`);
        const file_data = await fs.promises.readFile(filePath, { encoding: 'utf-8' });

        // Parse the CSV
        const records: string[][] = await new Promise((resolve, reject) => {
            parse(file_data, {
            }, (err, output) => {
                if (err) reject(err);
                else resolve(output);
            });
        });
        return records;
    }

    /**
     * Populates the database server with room data supplied by a `.csv`. file.
     */
    public async onModuleInit() {
        let retries = 0;
        const dbConfig = {
            user: 'dev',
            host: 'host.docker.internal',
            database: 'bookings',
            password: 'dev',
            port: 5432,
        };

        while (retries < DbPopulateModule.RETRY_COUNT_MAX) {
            let client: Client = null;
            try {
                client = new Client(dbConfig);
                await client.connect();
                console.log('Database connected');

                const csv_path = DbPopulateModule.CSV_FILE_NAME
                const csv_records = await DbPopulateModule.readCsvFile(csv_path);

                await client.query('BEGIN'); // start pg transaction

                for (const row of csv_records) {
                    // skip empty rows
                    if (row.length == 0 || row.every(cell => !cell.trim())) {
                        continue;
                    }

                    const [
                        name_and_type,
                        /* skip duplicate building entry in csv */,
                        capacity_str,
                        features_str,
                        building,
                        url
                    ] = row;

                    if (!name_and_type) continue; // skip if the primary field is empty; need a name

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

                    // basic room param parsing
                    const capacity = parseInt(capacity_str.trim(), 10) || 0;
                    const featuresList = features_str.split(';').map(f => f.trim()).filter(f => f.length > 0);
                    const building_clean = building.trim().replace(/^of the /i, '').toLowerCase();
                    const url_clean = url.trim();

                    // features.. way too verbose
                    // TODO : Replace with struct(s)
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

                    for (const f of featuresList) {
                        const f_lower = f.toLowerCase();

                        // projectors
                        if (f_lower.includes('projector')) {
                            const proj_match = f_lower.match(/(\d+)\s+digital\s+video\s+projector/);
                            num_projectors += proj_match ? parseInt(proj_match[1], 10) : 1;
                        }
                        // document Cameras
                        if (f_lower.includes('document camera')) {
                            const matchDocCam = f_lower.match(/(\d+)\s+document\s+camera/);
                            num_document_cameras += matchDocCam ? parseInt(matchDocCam[1], 10) : 1;
                        }

                        // features which may be simply present/absent
                        if (f_lower.includes('built-in classroom computer')) has_computer = true;
                        if (f_lower.includes('webcam')) has_webcam = true;
                        if (f_lower.includes('lecture capture')) has_lecture_capture = true;
                        if (f_lower.includes('enhanced lecture capture')) has_blackboard_capture = true;
                        if (f_lower.includes('podium')) has_podium = true;
                        if (f_lower.includes('room speakers')) has_room_speakers = true;
                        if (f_lower.includes('wireless mic')) has_wireless_mic = true;
                        if (f_lower.includes('hdmi')) has_hdmi_connector = true;
                        if (f_lower.includes('vga')) has_vga_connector = true;
                        if (f_lower.includes('3.5mm audio') || f_lower.includes('audio aux')) has_35mm_audio_connector = true;
                        if (has_blackboard_capture) has_lecture_capture = true;
                    }

                    // insert room records
                    const result = await client.query(`
                    INSERT INTO rooms (name, type, capacity, building, url)
                    VALUES ($1, $2, $3, $4, $5)
                    ON CONFLICT (name) DO UPDATE SET
                        capacity = EXCLUDED.capacity,
                        building = EXCLUDED.building,
                        url      = EXCLUDED.url
                    RETURNING id`,
                        [room_name, room_type, capacity, building_clean, url_clean]
                    )
                    const room_id = result.rows[0].id;

                    // insert tech records
                    await client.query(`
                    INSERT INTO room_tech (room_id, num_projectors, num_document_cameras)
                    VALUES ($1, $2, $3)
                    ON CONFLICT (room_id) DO UPDATE SET
                        num_projectors       = EXCLUDED.num_projectors,
                        num_document_cameras = EXCLUDED.num_document_cameras`,
                        [room_id, num_projectors, num_document_cameras]
                    );

                    // insert audio-visual equipment records
                    await client.query(`
                    INSERT INTO room_av (room_id, has_computer, has_webcam, has_lecture_capture, has_blackboard_capture, has_podium, has_room_speakers, has_wireless_mic)
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                    ON CONFLICT (room_id) DO UPDATE SET
                        has_computer = EXCLUDED.has_computer,
                        has_webcam = EXCLUDED.has_webcam,
                        has_lecture_capture = EXCLUDED.has_lecture_capture,
                        has_blackboard_capture = EXCLUDED.has_blackboard_capture,
                        has_podium = EXCLUDED.has_podium,
                        has_room_speakers = EXCLUDED.has_room_speakers,
                        has_wireless_mic = EXCLUDED.has_wireless_mic`,
                        [room_id, has_computer, has_webcam, has_lecture_capture, has_blackboard_capture, has_podium, has_room_speakers, has_wireless_mic]
                    );

                    // insert computer-connection equipment records
                    await client.query(`
                    INSERT INTO room_connector_types (room_id, has_hdmi_connector, has_vga_connector, has_35mm_audio_connector)
                    VALUES ($1, $2, $3, $4)
                    ON CONFLICT (room_id) DO UPDATE SET
                        has_hdmi_connector = EXCLUDED.has_hdmi_connector,
                        has_vga_connector = EXCLUDED.has_vga_connector,
                        has_35mm_audio_connector = EXCLUDED.has_35mm_audio_connector`,
                        [room_id, has_hdmi_connector, has_vga_connector, has_35mm_audio_connector]
                    );

                }

                await client.query('COMMIT');
                console.log('Database populated successfully');
                return;
            } catch (error) {
                console.error(`Attempt ${retries + 1} failed. Retrying in ${DbPopulateModule.RETRY_INTERVAL_MS / 1000}s...`);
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
                await DbPopulateModule.sleep(DbPopulateModule.RETRY_INTERVAL_MS);

                if (retries >= DbPopulateModule.RETRY_COUNT_MAX) {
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
