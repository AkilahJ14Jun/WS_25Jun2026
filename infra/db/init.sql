-- Initial Schema for Modular Weighing Scale System

-- Stations
CREATE TABLE "station" (
    "station_id" SERIAL PRIMARY KEY,
    "station_name" VARCHAR(255) NOT NULL,
    "description" TEXT
);

-- Scales
CREATE TABLE "scale" (
    "scale_id" SERIAL PRIMARY KEY,
    "scale_name" VARCHAR(255) NOT NULL,
    "com_port" VARCHAR(50) NOT NULL,
    "baud_rate" INTEGER DEFAULT 9600,
    "station_id" INTEGER REFERENCES "station"("station_id"),
    "status" VARCHAR(20) DEFAULT 'offline'
);

-- Cameras
CREATE TABLE "camera" (
    "camera_id" SERIAL PRIMARY KEY,
    "camera_name" VARCHAR(255) NOT NULL,
    "rtsp_url" VARCHAR(255) NOT NULL,
    "station_id" INTEGER REFERENCES "station"("station_id"),
    "status" VARCHAR(20) DEFAULT 'offline'
);

-- Customers
CREATE TABLE "customer" (
    "customer_id" SERIAL PRIMARY KEY,
    "name" VARCHAR(255) NOT NULL,
    "contact_number" VARCHAR(50) UNIQUE NOT NULL,
    "location" VARCHAR(255),
    "preferred_channels" TEXT[], -- Array of strings: ['telegram', 'email', 'whatsapp']
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Payment Modes
CREATE TABLE "payment_mode" (
    "payment_mode_id" SERIAL PRIMARY KEY,
    "mode_name" VARCHAR(50) NOT NULL,
    "description" TEXT
);

-- Weighing Records
CREATE TABLE "weighing_record" (
    "weighing_id" SERIAL PRIMARY KEY,
    "station_id" INTEGER REFERENCES "station"("station_id"),
    "scale_id" INTEGER REFERENCES "scale"("scale_id"),
    "customer_id" INTEGER REFERENCES "customer"("customer_id"),
    "payment_mode_id" INTEGER REFERENCES "payment_mode"("payment_mode_id"),
    "vehicle_reg" VARCHAR(20) NOT NULL,
    "transaction_date" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "tare_weight" DECIMAL(10, 2) NOT NULL,
    "loaded_weight" DECIMAL(10, 2),
    "net_weight" DECIMAL(10, 2),
    "material_loaded" VARCHAR(255),
    "charges" DECIMAL(10, 2),
    "operator_id" VARCHAR(50),
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Notification Logs
CREATE TABLE "notification_log" (
    "log_id" SERIAL PRIMARY KEY,
    "weighing_id" INTEGER REFERENCES "weighing_record"("weighing_id"),
    "channel" VARCHAR(20) NOT NULL,
    "status" VARCHAR(20) NOT NULL, -- 'SUCCESS', 'FAIL', 'RETRY'
    "error_message" TEXT,
    "sent_at" TIMESTAMP WITH TIME ZONE,
    "retry_count" INTEGER DEFAULT 0
);

-- Audit Logs
CREATE TABLE "audit_log" (
    "audit_id" SERIAL PRIMARY KEY,
    "weighing_id" INTEGER REFERENCES "weighing_record"("weighing_id"),
    "action" VARCHAR(20) NOT NULL, -- 'CREATE', 'UPDATE', 'DELETE'
    "actor" VARCHAR(50) NOT NULL,
    "timestamp" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX "idx_customer_contact" ON "customer"("contact_number");
CREATE INDEX "idx_weighing_station_date" ON "weighing_record"("station_id", "transaction_date");
CREATE INDEX "idx_notification_log_status" ON "notification_log"("status");

-- Initial Data
INSERT INTO "payment_mode" ("mode_name", "description") VALUES
('Cash', 'Traditional cash payment'),
('GPay', 'Google Pay digital wallet'),
('Net Banking', 'Online bank transfer'),
('IMPS', 'Immediate Payment Service');

-- Seed Station and Scale
INSERT INTO "station" ("station_name", "description") VALUES 
('Main Station', 'Primary weighing station at entrance');

INSERT INTO "scale" ("scale_name", "com_port", "baud_rate", "station_id", "status") VALUES 
('Main Scale', 'COM1', 9600, 1, 'online');
