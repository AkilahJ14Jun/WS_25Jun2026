# Modular Weighing Scale Web Application  
**Version:** 1.0  
**Date:** 2026‑02‑24  

---

## 1. Introduction  

This document describes the **technical design** of the **Modular Weighing Scale Web Application** (hereafter *the System*). The System is a web‑based solution that captures vehicle tare and loaded weights from serial‑connected scales, records transaction details, manages customer master data, and delivers instant notifications to customers via Telegram, Email, or WhatsApp.  

All functional requirements are expressed in **EARS** format and mapped to concrete architectural components, data models, APIs, and operational procedures. The design emphasizes **modularity**, **hardware abstraction**, **audit‑trail persistence**, and **robust error handling** to satisfy the approved user stories.

---

### 2.1. Modularity & Replaceability

- Each core module (weighing, customer, notification, configuration) is a **NestJS module** with its own controller, service, and dependency injection.
- The backend can be extended by adding new NestJS modules without touching existing ones.
- Hardware adapters are isolated classes (e.g. `ScaleAdapter`) — swap the implementation without changing the service layer.
- Frontend communicates with REST endpoints only, no direct DB access or internal URLs exposed.

See `architecture.mermaid` for the current system diagram.

---

## 3. Architecture Diagrams  

### 3.1. Component Diagram

```mermaid
graph TD
    subgraph Client
        A[Browser]
    end

    subgraph Frontend
        FE[Express Server :5173]
        SPA[React SPA (dist/)]
        FE -->|serves files| SPA
    end

    A -->|HTTP| FE
    FE -->|REST /weighings| W[Weighing Controller/Service]
    FE -->|REST /customers| C[Customer Controller/Service]
    FE -->|REST /configuration| CF[Configuration Controller/Service]
    FE -->|API calls| N[Notification Module]

    W --> DB[(SQLite)]
    C --> DB
    CF --> DB

    W -->|serialport| SCALE[Serial Scale]
    W -->|RTSP ref| CAM[IP Camera]
```

### 3.2. Sequence Diagram – **Weighing Transaction**  

```mermaid
sequenceDiagram
    participant Operator as Operator (UI)
    participant Gateway as API Gateway
    participant Weigh as Weighing Service
    participant Scale as Scale Adapter
    participant DB as SQLite
    participant Cust as Customer Service
    participant Notif as Notification Service
    participant MQ as RabbitMQ

    Operator->>Gateway: POST /weighings (payload)
    Gateway->>Weigh: POST /weighings
    Weigh->>Scale: Open COM port (scaleId)
    Scale-->>Weigh: Live weight (tare)
    Weigh->>DB: INSERT tare record (Customer lookup)
    Cust-->>Weigh: Customer record (auto‑save if new)
    Weigh->>Operator: Return tare UI (live weight)
    Operator->>Gateway: POST /weighings (loaded weight)
    Gateway->>Weigh: POST /weighings (loaded)
    Weigh->>Scale: Read loaded weight
    Weigh->>DB: INSERT loaded record (net = loaded - tare)
    Weigh->>Notif: Publish event to MQ (topic: weighing.complete)
    Notif->>MQ: Publish payload
    Notif->>Notif: Async dispatch (Telegram/Email/WhatsApp)
    Notif-->>Weigh: ACK (success/failure)
    Weigh->>Operator: Return final record (net weight, charges)
```

### 3.3. Sequence Diagram – **Notification Dispatch**  

```mermaid
sequenceDiagram
    participant Notif as Notification Service
    participant MQ as RabbitMQ
    participant Telegram as Telegram Bot API
    participant Email as SMTP Server
    participant WhatsApp as Twilio API

    Notif->>MQ: Consume weighing.complete
    MQ-->>Notif: Payload (recordId, customerId, details)
    alt Operator selected Telegram
        Notif->>Telegram: SendMessage (chatId, payload)
        Telegram-->>Notif: 200 OK
    else Operator selected Email
        Notif->>Email: SendMail (to, subject, body)
        Email-->>Notif: 200 OK
    else Operator selected WhatsApp
        Notif->>WhatsApp: SendMessage (to, payload)
        WhatsApp-->>Notif: 200 OK
    end
    Notif->>DB: INSERT NotificationLog (status, errorMsg)
    Notif-->>Operator: UI non‑blocking warning if any channel fails
```

### 3.4. ER Diagram – Data Model  

```mermaid
erDiagram
    STATION ||--o{ SCALE : "uses"
    STATION ||--o{ CAMERA : "uses"
    SCALE ||--o{ WEIGHING_RECORD : "records"
    CAMERA ||--o{ WEIGHING_RECORD : "records"
    CUSTOMER ||--o{ WEIGHING_RECORD : "belongs to"
    PAYMENT_MODE ||--o{ WEIGHING_RECORD : "used for"
    WEIGHING_RECORD ||--o{ NOTIFICATION_LOG : "triggers"
    WEIGHING_RECORD ||--o{ AUDIT_LOG : "has"

    STATION {
        int station_id PK
        varchar station_name
        varchar description
    }
    SCALE {
        int scale_id PK
        varchar scale_name
        varchar com_port
        int station_id FK
        varchar status
    }
    CAMERA {
        int camera_id PK
        varchar camera_name
        varchar rtsp_url
        int station_id FK
        varchar status
    }
    CUSTOMER {
        int customer_id PK
        varchar name
        varchar contact_number
        varchar location
        datetime created_at
        datetime updated_at
        varchar preferred_channels
    }
    PAYMENT_MODE {
        int payment_mode_id PK
        varchar mode_name
        varchar description
    }
    WEIGHING_RECORD {
        int weighing_id PK
        int station_id FK
        int scale_id FK
        int customer_id FK
        int payment_mode_id FK
        datetime transaction_date
        decimal tare_weight
        decimal loaded_weight
        decimal net_weight
        varchar material_loaded
        decimal charges
        varchar payment_mode_selected
        varchar operator_id
        datetime created_at
        datetime updated_at
    }
    NOTIFICATION_LOG {
        int log_id PK
        int weighing_id FK
        varchar channel
        varchar status
        varchar error_message
        datetime sent_at
        datetime retry_count
    }
    AUDIT_LOG {
        int audit_id PK
        int weighing_id FK
        varchar action
        varchar actor
        datetime timestamp
    }
```

---

## 4. Detailed Component Design  

### 4.1. Weighing Service  

| Sub‑module | Description |
|------------|-------------|
| **Scale Adapter** | `ScaleAdapter` – opens a COM port (or virtual serial) using `pyserial`, reads weight in real‑time, handles timeouts, retries, and fallback to “offline” status. |
| **Camera Adapter** | `CameraAdapter` – streams RTSP/HTTP via `ffmpeg` or `OpenCV`, provides a short preview URL for UI. |
| **Transaction Manager** | Orchestrates tare → loaded → net weight calculation, validates mandatory fields, enforces duplicate‑customer check via Customer Service. |
| **Rate Engine** | Simple lookup table (`payment_mode_id → charge_rate`) – manual entry only (v1). |
| **Event Publisher** | Publishes `weighing.complete` events to RabbitMQ for async notification. |
| **Audit Logger** | Writes immutable audit entries (who, when, what) to `audit_log` table. |

**Key API Endpoints**  

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/weighings` | Create a weighing transaction (tare + loaded). Payload includes `station_id`, `scale_id`, `vehicle_reg`, `tare_weight`, `loaded_weight`, optional `charges`. | Operator |
| GET | `/weighings/{id}` | Retrieve a weighing record (including net weight, audit). | Operator / Admin |
| PUT | `/weighings/{id}` | Update fields (e.g., charges) – only allowed within 5 min of creation. | Operator |
| DELETE | `/weighings/{id}` | Delete (soft‑delete) – admin only. | Admin |
| POST | `/weighings/search` | Filter by date, station, customer, etc. | Operator / Admin |

### 4.2. Customer Service  

| Sub‑module | Description |
|------------|-------------|
| **Customer Repository** | CRUD on `customer` table, enforces unique `contact_number`. |
| **Search Engine** | Partial‑match fuzzy search (Levenshtein distance) on `name` and `contact_number`. Returns dropdown suggestions. |
| **Auto‑Save Logic** | When a weighing payload contains a new `contact_number`, inserts a new row if not present. |
| **Preferred Channels** | Stores a JSON array (`["telegram","email"]`) for each customer; UI can default to these. |

**Key API Endpoints**  

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/customers` | Create a new customer (admin only). | Admin |
| GET | `/customers/{id}` | Retrieve full record. | Operator / Admin |
| GET | `/customers/search` | Search by name/contact (partial). | Operator / Admin |
| PUT | `/customers/{id}` | Update contact number/location (admin). | Admin |
| DELETE | `/customers/{id}` | Delete (admin). | Admin |

### 4.3. Notification Service  

| Sub‑module | Description |
|------------|-------------|
| **Channel Dispatcher** | `TelegramDispatcher`, `EmailDispatcher`, `WhatsAppDispatcher` – each implements a common `send(payload, channel)` interface. |
| **Retry Queue** | RabbitMQ consumer with exponential back‑off (max 5 retries). |
| **Error Logger** | Writes to `notification_log` with status (`SUCCESS`, `FAIL`, `RETRY`). |
| **Operator UI** | Non‑blocking toast notifications; operator can click “Retry”. |

**Key API Endpoints**  

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/notifications` | Dispatch a notification (internal use – called by Weighing Service). | Operator / Admin |
| GET | `/notifications/{id}` | Retrieve status of a specific notification. | Operator / Admin |
| POST | `/notifications/retry` | Force retry for a failed notification. | Operator |

### 4.4. Configuration Service  

| Sub‑module | Description |
|------------|-------------|
| **Scale Management** | CRUD on `scale` table; includes `test_connection` endpoint that reads a sample weight. |
| **Camera Management** | CRUD on `camera` table; includes `preview` endpoint returning a short‑lived video thumbnail. |
| **Station Management** | CRUD on `station` table; UI shows a list of stations with assigned devices. |
| **Payment Mode Management** | CRUD on `payment_mode` table; admin can add new modes (e.g., “cash”, “GPay”). |
| **Device Assignment** | When a station is selected, the UI filters available scales & cameras via `/config/scales?station_id=…` and `/config/cameras?station_id=…`. |

**Key API Endpoints**  

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/config/scales` | Add a new scale. | Admin |
| GET | `/config/scales/{id}` | Retrieve scale details. | Admin |
| POST | `/config/cameras` | Add a new camera. | Admin |
| GET | `/config/stations` | List stations with assigned devices. | Admin |
| POST | `/config/payment_modes` | Add a new payment mode. | Admin |

### 4.5. API Gateway  

- **TLS termination** (HTTPS only).  
- **JWT validation** – token contains `role` claim (`operator` or `admin`).  
- **Rate limiting** – 100 req/min per IP.  
- **Circuit breaker** – fallback to cached scale status if hardware service is down.  

### 4.6. Hardware Abstraction Layer  

| Device | Adapter | Config Source | Failure Modes |
|--------|---------|---------------|--------------|
| Serial Scale | `ScaleAdapter` (pyserial) | `scale.com_port`, `scale.baud_rate` from DB | Timeout, CRC error → status = `offline`; UI shows “Scale not responding”. |
| IP Camera | `CameraAdapter` (ffmpeg) | `camera.rtsp_url` from DB | Stream unreachable → status = `offline`; UI shows “Camera preview unavailable”. |

Both adapters expose a **health endpoint** (`GET /health/scale/{id}`, `GET /health/camera/{id}`) used by the gateway for circuit‑breaker decisions.

---

## 5. Data Model Details  

### 5.1. Core Tables  

| Table | Primary Key | Important Columns | Relationships |
|-------|-------------|-------------------|--------------|
| `station` | `station_id` | `station_name`, `description` | 1‑N to `scale`, `camera` |
| `scale` | `scale_id` | `scale_name`, `com_port`, `baud_rate`, `status` | N‑1 to `station` |
| `camera` | `camera_id` | `camera_name`, `rtsp_url`, `status` | N‑1 to `station` |
| `customer` | `customer_id` | `name`, `contact_number`, `location`, `preferred_channels` | N‑1 to `weighing_record` |
| `payment_mode` | `payment_mode_id` | `mode_name`, `description` | N‑1 to `weighing_record` |
| `weighing_record` | `weighing_id` | `station_id`, `scale_id`, `customer_id`, `payment_mode_id`, `transaction_date`, `tare_weight`, `loaded_weight`, `net_weight`, `charges`, `operator_id` | N‑1 to `notification_log`, `audit_log` |
| `notification_log` | `log_id` | `weighing_id`, `channel`, `status`, `error_message`, `sent_at` | 1‑N to `weighing_record` |
| `audit_log` | `audit_id` | `weighing_id`, `action`, `actor`, `timestamp` | 1‑N to `weighing_record` |

**Indexes**  

- `idx_customer_contact` on `contact_number` (unique).  
- `idx_weighing_station_date` on `(station_id, transaction_date)`.  
- `idx_notification_log_status` on `status`.  

**Audit Trail**  

All `INSERT/UPDATE/DELETE` operations on `weighing_record`, `customer`, `scale`, `camera`, `payment_mode` are logged in `audit_log` with `action` = `CREATE|UPDATE|DELETE`, `actor` = JWT `sub` (user id), and `timestamp`.

---

## 6. API Specification (OpenAPI Summary)  

Below is a **concise OpenAPI 3.0** summary for each service. Full spec files are stored in the repository (`/api/spec/`).

### 6.1. Weighing Service  

```yaml
openapi: 3.0.0
info:
  title: Weighing Service API
  version: 1.0.0
paths:
  /weighings:
    post:
      summary: Create a weighing transaction (tare + loaded)
      security:
        - bearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/WeighingCreateRequest'
      responses:
        '201':
          description: Weighing record created
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/WeighingResponse'
        '400':
          description: Validation error
        '401':
          description: Unauthorized
        '500':
          description: Internal error (hardware failure)
components:
  schemas:
    WeighingCreateRequest:
      type: object
      required: [station_id, scale_id, vehicle_reg, tare_weight, loaded_weight]
      properties:
        station_id: {type: integer}
        scale_id:   {type: integer}
        vehicle_reg:{type: string}
        tare_weight:{type: number, format: float}
        loaded_weight:{type: number, format: float}
        charges:    {type: number, format: float, nullable: true}
        material_loaded:{type: string, nullable: true}
        payment_mode_selected:{type: string, enum: [cash,gpay,netbanking,imps]}
    WeighingResponse:
      type: object
      properties:
        weighing_id: {type: integer}
        net_weight: {type: number, format: float}
        charges:    {type: number, format: float}
        status:     {type: string, enum: [success,failure]}
        error_msg:  {type: string, nullable: true}
```

### 6.2. Customer Service  

```yaml
openapi: 3.0.0
info:
  title: Customer Service API
  version: 1.0.0
paths:
  /customers:
    post:
      summary: Create a new customer (admin only)
      security:
        - bearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CustomerCreateRequest'
  /customers/search:
    get:
      summary: Search customers (partial match)
      parameters:
        - name: query
          in: query
          required: true
          schema: {type: string}
      responses:
        '200':
          description: List of matching customers
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/CustomerSearchResponse'
components:
  schemas:
    CustomerCreateRequest:
      type: object
      required: [name, contact_number]
      properties:
        name: {type: string}
        contact_number: {type: string, format: email}
        location: {type: string, nullable: true}
        preferred_channels: {type: array, items: {type: string, enum: [telegram,email,whatsapp]}, nullable: true}
    CustomerSearchResponse:
      type: array
      items:
        $ref: '#/components/schemas/Customer'
```

### 6.3. Notification Service  

```yaml
openapi: 3.0.0
info:
  title: Notification Service API
  version: 1.0.0
paths:
  /notifications:
    post:
      summary: Dispatch notification (internal)
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/NotificationDispatchRequest'
    /notifications/{id}:
      get:
        summary: Get status of a dispatched notification
components:
  schemas:
    NotificationDispatchRequest:
      type: object
      required: [weighing_id, channels]
      properties:
        weighing_id: {type: integer}
        channels:   {type: array, items: {type: string, enum: [telegram,email,whatsapp]}}
```

### 6.4. Configuration Service  

```yaml
openapi: 3.0.0
info:
  title: Configuration Service API
  version: 1.0.0
paths:
  /config/scales:
    post:
      summary: Add a new scale
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/ScaleCreateRequest'
  /config/cameras:
    post:
      summary: Add a new camera
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CameraCreateRequest'
components:
  schemas:
    ScaleCreateRequest:
      type: object
      required: [scale_name, com_port, station_id]
      properties:
        scale_name: {type: string}
        com_port:   {type: string}
        baud_rate:  {type: integer, default: 9600}
        station_id: {type: integer}
    CameraCreateRequest:
      type: object
      required: [camera_name, rtsp_url, station_id]
      properties:
        camera_name: {type: string}
        rtsp_url:    {type: string}
        station_id:  {type: integer}
```

---

## 7. Hardware Abstraction Layer (HAL)  

### 7.1. Serial Scale Adapter  

- **Library**: `pyserial` (Python).  
- **Configuration**: `scale.com_port`, `scale.baud_rate`, `scale.timeout_ms`.  
- **API**: `ScaleAdapter.read_weight(scale_id) → float` (returns `None` on timeout).  
- **Health Check**: `GET /health/scale/{id}` → `{"status":"online","last_read":"2025‑12‑01T12:34:56Z"}`.  

### 7.2. IP Camera Adapter  

- **Library**: `ffmpeg` (subprocess) + `OpenCV` for preview.  
- **Configuration**: `camera.rtsp_url`, `camera.resolution`, `camera.fps`.  
- **API**: `CameraAdapter.get_preview_url(camera_id) → string` (short‑lived URL).  
- **Health Check**: `GET /health/camera/{id}` → `{"status":"online","last_frame":"2025‑12‑01T12:34:56Z"}`.  

Both adapters are **stateless**; they read configuration from the DB at startup and cache it in memory. If a device becomes offline, the adapter updates its `status` column via a background job (`ScaleHealthMonitor`, `CameraHealthMonitor`).

---

## 8. Business Flow Descriptions  

### 8.1. Weighing Transaction (Operator)  

1. **Select Station** → UI fetches available scales & cameras via `/config/scales?station_id=…` and `/config/cameras?station_id=…`.  
2. **Select Scale** → UI opens a WebSocket to `/weighings/stream/{scale_id}` for live weight updates.  
3. **Enter Vehicle Reg** → UI validates format (e.g., `^[A-Z]{2}\d{4}[A-Z]{2}$`).  
4. **Tare Capture** → Operator clicks “Start Tare”. Service reads weight, stores record, UI shows live weight.  
5. **Load Vehicle** → Operator clicks “Start Load”. Service reads second weight, calculates net weight, stores record.  
6. **Charges Entry** → Operator selects payment mode, enters charges (or uses default rate).  
7. **Save** → Transaction persisted, event published to RabbitMQ.  
8. **Notification** → Notification Service consumes event, sends to selected channels, logs outcome.  

### 8.2. Customer Auto‑Save  

- When a weighing payload contains a `contact_number` not present in `customer`, the Weighing Service calls `POST /customers` (admin‑only endpoint) via internal service-to-service token.  
- The Customer Service inserts a new row, returns `customer_id`.  
- UI auto‑fills `customer_name` and `location` fields.  

### 8.3. Notification Dispatch  

- Operator selects one or more channels (Telegram, Email, WhatsApp) in the UI.  
- Weighing Service publishes a message to RabbitMQ topic `weighing.complete`.  
- Notification Service consumes the message, iterates over selected channels, calls the respective dispatcher.  
- On failure, dispatcher returns error; Notification Service increments `retry_count` and logs `error_message`.  
- UI shows a toast: “Telegram sent – OK”, “Email failed – retry”.  

### 8.4. Configuration Management  

- Admin UI calls `/config/scales` to add a new scale.  
- Service validates COM port availability (attempts a `pyserial` open).  
- If successful, inserts a row with `status='online'`.  
- Admin can preview camera feed via `/config/cameras/{id}/preview` (short‑lived URL).  

---

## 9. Error Handling & Logging  

| Failure Scenario | Detection | Immediate UI Action | Backend Logging | Retry / Recovery |
|------------------|-----------|--------------------|----------------|-----------------|
| **Scale timeout** | `ScaleAdapter.read_weight` returns `None` after `timeout_ms` | Show “Scale not responding – offline” badge; operator can switch to another scale | `ERROR` level log with `scale_id`, `timestamp`, `error_msg` | Auto‑re‑attempt every 30 s; status column updated to `offline` |
| **Duplicate customer contact** | `CustomerService` checks `contact_number` uniqueness | UI shows “Customer already exists – select from list” | `WARN` log with `contact_number` | No retry – transaction proceeds with existing customer |
| **Invalid vehicle registration** | Validation regex in Weighing Service | UI highlights field, prevents submit | `ERROR` log with `vehicle_reg` | Transaction aborted, operator retries |
| **Notification channel failure** | Dispatcher returns HTTP error code | Toast “Failed – retry” (non‑blocking) | `ERROR` log with `channel`, `error_message`, `retry_count` | Retry up to 5 times (exponential back‑off) |
| **Database constraint violation** | DB raises `IntegrityError` | UI shows “Unable to save – duplicate key” | `ERROR` log with stack trace | Transaction rolled back; operator can correct data |
| **Hardware connection loss during weighing** | Scale status changes to `offline` mid‑transaction | UI disables “Load” button, shows “Scale disconnected” | `WARN` log with `scale_id`, `timestamp` | Operator can abort or switch scale; transaction not persisted until load captured |

All logs are **structured JSON** with fields: `timestamp`, `level`, `service`, `request_id`, `error_code`, `message`, `details`. Logs are shipped to **Loki** via Fluent Bit; metrics to **Prometheus** (e.g., `scale_status_online`, `notification_success_total`).

---

## 10. Security Considerations  

| Concern | Mitigation |
|---------|------------|
| **Authentication** | JWT (RS256) signed by internal CA; token contains `sub` (user id) and `role`. |
| **Authorization** | RBAC enforced at API gateway and each service; `operator` can only POST/GET weighing endpoints; `admin` can access config endpoints. |
| **Transport Security** | TLS 1.3 termination at NGINX; internal service‑to‑service calls use mTLS (client cert). |
| **Data at Rest** | PostgreSQL encrypted with pgcrypto; contact numbers stored as `TEXT` (no hashing). |
| **Secrets Management** | RabbitMQ credentials, Telegram Bot token, SMTP credentials stored in HashiCorp Vault; injected as env vars. |
| **Audit Trail** | Immutable `audit_log`