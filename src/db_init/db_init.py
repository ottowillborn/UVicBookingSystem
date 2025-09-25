#!/usr/bin/env python3

import csv
import psycopg2
import time
import os
import re

# wait until the postgres server is running
RETRY_INTERVAL = 5
RETRY_COUNT_MAX = 10

def populate_database():
    retries = 0
    while(retries < RETRY_COUNT_MAX):
        """Reads data from uvic_rooms.csv and populates the PostgreSQL database."""
        try:
            conn = psycopg2.connect(
                dbname="bookings",
                user="dev",
                password="dev",
                host="host.docker.internal",
                port="5432"
            )
            cur = conn.cursor()

    # MAC A144 - David Lam Auditorium

            csv_file_path = os.path.join(os.path.dirname(__file__), 'uvic_rooms.csv')

            with open(csv_file_path, mode='r', encoding='utf-8') as csvfile:
                reader = csv.reader(csvfile)
                for row in reader:
                    # Skip any empty rows
                    if not row:
                        continue
                    
                    # Parse the data from the CSV row
                    name_and_type, _, capacity_str, features_str, building, url = row

                    
                    # Split the first field to get room name and type
                    print("attempt to match: " + name_and_type.strip())
                    match = re.match(r'([A-Z ]+\s[A-Z0-9]+)\s*[-–]\s*([A-Za-z0-9 -]*)', name_and_type.strip())
                    if match:
                        print("regex matched")
                        room_name = match.group(1).strip().upper()
                        room_type = match.group(2).strip().lower()
                    else:
                        print("no regex matched")
                        room_name = name_and_type.strip()
                        room_type = 'other'

                    print("room name: " + room_name)

                    capacity = int(capacity_str.strip())
                    
                    # Parse the semicolon-separated features
                    features_list = [f.strip() for f in features_str.split(';')]

                    # Initialize technology and AV flags
                    num_projectors = 0
                    num_document_cameras = 0
                    has_computer = False
                    has_webcam = False
                    has_lecture_capture = False
                    has_blackboard_capture = False
                    has_podium = False
                    has_room_speakers = False
                    has_wireless_mic = False
                    has_hdmi_connector = False
                    has_vga_connector = False
                    has_35mm_audio_connector = False

                    for feature in features_list:
                        feature = feature.lower()
                        if "projector" in feature:
                            match_proj = re.search(r'(\d+)\s+digital\s+video\s+projector', feature)
                            if match_proj:
                                num_projectors += int(match_proj.group(1))
                            else:
                                num_projectors += 1
                        if "document camera" in feature:
                            match_doc_cam = re.search(r'(\d+)\s+document\s+camera', feature)
                            if match_doc_cam:
                                num_document_cameras += int(match_doc_cam.group(1))
                            else:
                                num_document_cameras += 1
                        if "built-in classroom computer" in feature:
                            has_computer = True
                        if "webcam" in feature:
                            has_webcam = True
                        if "lecture capture" in feature:
                            has_lecture_capture = True
                        if "enhanced lecture capture" in feature:
                            has_blackboard_capture = True
                        if "podium" in feature:
                            has_podium = True
                        if "room speakers" in feature:
                            has_room_speakers = True
                        if "wireless mic" in feature:
                            has_wireless_mic = True
                        if "HDMI" in feature:
                            has_hdmi_connector = True
                        if "VGA" in feature:
                            has_vga_connector = True
                        if "3.5mm audio" in feature or "audio aux" in feature:
                            has_35mm_audio_connector = True

                    # TODO: Check if record already exists by room name, and update it.
                    # this avoids inserting duplicates

                    # Insert into the rooms table
                    cur.execute(
                        "INSERT INTO rooms (name, type, capacity, building, url) VALUES (%s, %s, %s, %s, %s) RETURNING id;",
                        (room_name, room_type, capacity, building.strip().replace("of the ", "", 1).lower(), url.strip())
                    )
                    room_id = cur.fetchone()[0]

                    # Insert into the room_tech table
                    cur.execute(
                        "INSERT INTO room_tech (room_id, num_projectors, num_document_cameras) VALUES (%s, %s, %s);",
                        (room_id, num_projectors, num_document_cameras)
                    )

                    # Insert into the room_av table
                    cur.execute(
                        "INSERT INTO room_av (room_id, has_computer, has_webcam, has_lecture_capture, has_blackboard_capture, has_podium, has_room_speakers, has_wireless_mic) VALUES (%s, %s, %s, %s, %s, %s, %s, %s);",
                        (room_id, has_computer, has_webcam, has_lecture_capture, has_blackboard_capture, has_podium, has_room_speakers, has_wireless_mic)
                    )

                    # Insert into the room_connector_types table
                    cur.execute(
                        "INSERT INTO room_connector_types (room_id, has_hdmi_connector, has_vga_connector, has_35mm_audio_connector) VALUES (%s, %s, %s, %s);",
                        (room_id, has_hdmi_connector, has_vga_connector, has_35mm_audio_connector)
                    )
            
            conn.commit()
            cur.close()
            conn.close()
            print("Database populated successfully.")
            exit()
        
        # TODO: stupid; fix this later
        except Exception as e:
            time.sleep(RETRY_INTERVAL)
            retries += 1
            continue

if __name__ == "__main__":
    populate_database()