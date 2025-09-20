CREATE TABLE IF NOT EXISTS rooms (
    room TEXT PRIMARY KEY,
    capacity INT,
    url TEXT
);

CREATE TYPE RECORDING_CAPABILITY AS ENUM (
    'none',
    'normal',
    'enhanced'
);

CREATE TABLE IF NOT EXISTS av_equipment (
    room TEXT PRIMARY KEY REFERENCES rooms(room) ON DELETE CASCADE,
    n_projectors INT,
    n_doc_cameras INT,
    has_computer BOOLEAN,
    recording_capability RECORDING_CAPABILITY,
    has_speakers BOOLEAN,
    has_mic BOOLEAN
);

CREATE TABLE IF NOT EXISTS computer_interfaces (
    room TEXT PRIMARY KEY REFERENCES rooms(room) ON DELETE CASCADE,
    has_hdmi BOOLEAN,
    has_vga BOOLEAN,
    has_3_5_audio BOOLEAN
);

CREATE TYPE USER_PERMS AS ENUM (
    'basic',
    'registrar',
    'admin'
);

CREATE TABLE IF NOT EXISTS users (
    user_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_email TEXT,
    user_permission USER_PERMS NOT NULL
);

CREATE TABLE IF NOT EXISTS bookings (
    room TEXT REFERENCES rooms(room) ON DELETE CASCADE,
    user_id INT REFERENCES users(user_id) ON DELETE CASCADE,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    PRIMARY KEY(room, user_id)
);
