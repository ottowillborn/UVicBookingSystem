CREATE TYPE ROOM_TYPE AS ENUM (
    'lecture theatre',
    'classroom',
    'other'
);

CREATE TABLE rooms (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type ROOM_TYPE,
    capacity INTEGER,
    building VARCHAR(255),
    url VARCHAR(255)
);

CREATE TABLE room_tech_equipment (
    room_id INTEGER PRIMARY KEY REFERENCES rooms(id) ON DELETE CASCADE,
    num_projectors INTEGER DEFAULT 0,
    num_document_cameras INTEGER DEFAULT 0
);

CREATE TABLE room_audio_visual_features (
    room_id INTEGER PRIMARY KEY REFERENCES rooms(id) ON DELETE CASCADE,
    has_computer BOOLEAN DEFAULT FALSE,
    has_webcam BOOLEAN DEFAULT FALSE,
    has_lecture_capture BOOLEAN DEFAULT FALSE,
    has_blackboard_capture BOOLEAN DEFAULT FALSE,
    has_podium BOOLEAN DEFAULT FALSE,
    has_room_speakers BOOLEAN DEFAULT FALSE,
    has_wireless_mic BOOLEAN DEFAULT FALSE
);

CREATE TABLE room_connector_types (
    room_id INTEGER PRIMARY KEY REFERENCES rooms(id) ON DELETE CASCADE,
    has_hdmi_connector BOOLEAN DEFAULT FALSE,
    has_vga_connector BOOLEAN DEFAULT FALSE,
    has_35mm_audio_connector BOOLEAN DEFAULT FALSE
);

CREATE TYPE USER_PERMS AS ENUM (
    'basic',
    'registrar',
    'admin'
);

CREATE TABLE users (
    user_email PRIMARY KEY,
    user_permission USER_PERMS NOT NULL
);

CREATE TABLE bookings (
    room_id INTEGER REFERENCES rooms(id) ON DELETE CASCADE,
    user_email TEXT REFERENCES users(user_email) ON DELETE CASCADE,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    PRIMARY KEY(room_id, user_id)
);
