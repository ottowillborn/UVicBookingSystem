CREATE TABLE rooms (
    id SERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    type TEXT,
    capacity INTEGER NOT NULL,
    building TEXT,
    url TEXT
);

CREATE TABLE room_tech (
    room_id INTEGER PRIMARY KEY REFERENCES rooms (id) ON DELETE CASCADE,
    num_projectors INTEGER DEFAULT 0,
    num_document_cameras INTEGER DEFAULT 0
);

CREATE TABLE room_av (
    room_id INTEGER PRIMARY KEY REFERENCES rooms (id) ON DELETE CASCADE,
    has_computer BOOLEAN DEFAULT FALSE,
    has_webcam BOOLEAN DEFAULT FALSE,
    has_lecture_capture BOOLEAN DEFAULT FALSE,
    has_blackboard_capture BOOLEAN DEFAULT FALSE,
    has_podium BOOLEAN DEFAULT FALSE,
    has_room_speakers BOOLEAN DEFAULT FALSE,
    has_wireless_mic BOOLEAN DEFAULT FALSE
);

CREATE TABLE room_connector_types (
    room_id INTEGER PRIMARY KEY REFERENCES rooms (id) ON DELETE CASCADE,
    has_hdmi_connector BOOLEAN DEFAULT FALSE,
    has_vga_connector BOOLEAN DEFAULT FALSE,
    has_35mm_audio_connector BOOLEAN DEFAULT FALSE
);

CREATE TYPE USER_PERMS AS ENUM (
    'staff',
    'registrar',
    'admin'
);

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    user_email TEXT UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    user_permission USER_PERMS NOT NULL,
    api_key Text UNIQUE DEFAULT NULL
);

-- See Prompt 2.1 in docs/prompts.md
CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    room_id INTEGER REFERENCES rooms (id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users (id) ON DELETE CASCADE,
    title TEXT,
    day DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    active BOOLEAN DEFAULT TRUE
);

-- CREATE TABLE booking_log (
--     id SERIAL PRIMARY KEY,
--     booking_id INTEGER REFERENCES bookings (id) ON DELETE CASCADE,
--     room_id INTEGER REFERENCES rooms (id) ON DELETE CASCADE,
--     user_id INTEGER REFERENCES users (id) ON DELETE CASCADE,
--     title TEXT,
--     day DATE NOT NULL,
--     start_time TIME NOT NULL,
--     end_time TIME NOT NULL,
--     active BOOLEAN DEFAULT TRUE,
-- );