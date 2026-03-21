#!/usr/bin/env python3
"""
Seed the SMWCS roadmap into the project tracker.
Run: python seed_smwcs.py
Or via Docker: docker exec tracker_backend python seed_smwcs.py

Requires: pip install pymongo
"""
import os
from datetime import datetime, timezone
from pymongo import MongoClient

MONGO_URI = os.environ.get('MONGO_URI', 'mongodb://localhost:27017')
MONGO_DB  = os.environ.get('MONGO_DB',  'project_tracker')

client = MongoClient(MONGO_URI)
db     = client[MONGO_DB]

now = datetime.now(timezone.utc).isoformat()

# ── Clear existing SMWCS data ─────────────────────────────────────────────
print("Clearing existing SMWCS data...")
db.projects.delete_many({'name': 'SMWCS — Full System'})

# ── Create project ────────────────────────────────────────────────────────
proj = {
    'name':        'SMWCS — Full System',
    'description': 'Smart Municipal Waste Collection System — Python/Django/React build roadmap',
    'color':       '#006D77',
    'icon':        '🗑️',
    'created_at':  now,
    'updated_at':  now,
}
proj_id = str(db.projects.insert_one(proj).inserted_id)
print(f"Created project: {proj_id}")

# ── Phases ────────────────────────────────────────────────────────────────
PHASES = [
    {'name': 'Phase 1 — Foundation',           'color': '#006D77', 'order': 0},
    {'name': 'Phase 2 — Core Services',         'color': '#185FA5', 'order': 1},
    {'name': 'Phase 3 — Intelligence & Terminals','color': '#534AB7','order': 2},
    {'name': 'Phase 4 — Dashboard & Launch',    'color': '#BA7517', 'order': 3},
]

phase_docs = []
for ph in PHASES:
    doc = {**ph, 'project_id': proj_id, 'created_at': now}
    db.phases.insert_one(doc)
    phase_docs.append({**doc, '_id': str(doc['_id'])})
    print(f"  Phase: {ph['name']}")

# ── Tasks ─────────────────────────────────────────────────────────────────
TASKS = [
    # ── PHASE 1 ──
    ('Phase 1 — Foundation', 'Pre-development setup',     'Create GitHub organisation and smwcs private monorepo',                               'DevOps'),
    ('Phase 1 — Foundation', 'Pre-development setup',     'Configure branch protection on main: require PR reviews, require CI pass',           'DevOps'),
    ('Phase 1 — Foundation', 'Pre-development setup',     'Install Python 3.11, Poetry, Docker, kubectl, Helm on all developer machines',       'DevOps'),
    ('Phase 1 — Foundation', 'Pre-development setup',     'Run Docker Compose stack — all 8 containers healthy',                                'DevOps'),
    ('Phase 1 — Foundation', 'Pre-development setup',     'Create GitHub Actions CI template: ruff, mypy, pytest, coverage gate',               'DevOps'),
    ('Phase 1 — Foundation', 'Pre-development setup',     'Open cloud provider account. Set billing alerts at $100 and $300',                   'DevOps'),
    ('Phase 1 — Foundation', 'Pre-development setup',     'Provision staging Kubernetes cluster (3 worker nodes)',                               'DevOps'),
    ('Phase 1 — Foundation', 'Pre-development setup',     'Deploy Kong API gateway, cert-manager, kube-prometheus-stack to staging',            'DevOps'),
    ('Phase 1 — Foundation', 'Shared libraries',          'Build shared structlog LoggingMiddleware for all FastAPI services',                   'core'),
    ('Phase 1 — Foundation', 'Shared libraries',          'Build shared Prometheus MetricsMiddleware — exposes /metrics endpoint',               'core'),
    ('Phase 1 — Foundation', 'Shared libraries',          'Build shared RBAC dependency: PERMISSIONS dict and require_permission() factory',     'core'),
    ('Phase 1 — Foundation', 'Shared libraries',          'Create pyproject.toml and Dockerfile templates for new services',                    'core'),
    ('Phase 1 — Foundation', 'Auth service',              'Build auth-service FastAPI app factory with lifespan, CORS, middleware',              'core'),
    ('Phase 1 — Foundation', 'Auth service',              'Implement JWT: create_access_token(), create_refresh_token(), decode_access_token()', 'core'),
    ('Phase 1 — Foundation', 'Auth service',              'Implement password hashing: hash_password() and verify_password() using passlib',     'core'),
    ('Phase 1 — Foundation', 'Auth service',              'Implement TOTP MFA: generate_mfa_secret(), generate_qr_code_b64(), verify_totp()',   'core'),
    ('Phase 1 — Foundation', 'Auth service',              'Build /login, /refresh, /logout, /mfa/setup, /mfa/verify endpoints',                 'core'),
    ('Phase 1 — Foundation', 'Auth service',              'Write pytest tests for all auth flows — access ≥90% coverage',                       'core'),
    ('Phase 1 — Foundation', 'Auth service',              'Deploy auth-service to staging Kubernetes, expose via Kong with JWT plugin',          'DevOps'),
    ('Phase 1 — Foundation', 'Database setup',            'Enable PostGIS and uuid-ossp extensions on PostgreSQL container',                     'core'),
    ('Phase 1 — Foundation', 'Database setup',            'Define SQLAlchemy models: Zone, Bin, Sensor, SensorMaintenance',                      'core'),
    ('Phase 1 — Foundation', 'Database setup',            'Define SQLAlchemy models: Truck, Driver, Shift',                                      'core'),
    ('Phase 1 — Foundation', 'Database setup',            'Define SQLAlchemy models: Route, RouteStop, Alert, SystemUser, AuditLog',             'core'),
    ('Phase 1 — Foundation', 'Database setup',            'Initialise Alembic in each service, write and apply initial migrations',              'core'),
    ('Phase 1 — Foundation', 'Database setup',            'Configure InfluxDB buckets: sensor_telemetry and fleet_positions',                    'core'),
    ('Phase 1 — Foundation', 'Database setup',            'Configure MongoDB indexes for citizen collections',                                   'core'),

    # ── PHASE 2 ──
    ('Phase 2 — Core Services', 'Bin registry service',   'Build bin-registry FastAPI app factory, database.py async session, config.py',       'core'),
    ('Phase 2 — Core Services', 'Bin registry service',   'Build Zone CRUD with PostGIS POLYGON boundary storage',                              'core'),
    ('Phase 2 — Core Services', 'Bin registry service',   'Build Bin CRUD with POINT location, zone/status/fill filters, pagination',           'core'),
    ('Phase 2 — Core Services', 'Bin registry service',   'Build fill summary endpoint: bin counts by status per zone',                         'core'),
    ('Phase 2 — Core Services', 'Bin registry service',   'Write pytest integration tests with Testcontainers PostgreSQL ≥80% coverage',        'core'),
    ('Phase 2 — Core Services', 'Fleet service',          'Build Truck, Driver, Shift CRUD endpoints',                                          'core'),
    ('Phase 2 — Core Services', 'Fleet service',          'Build GPS position write: truck.position Kafka event → InfluxDB fleet_positions',     'core'),
    ('Phase 2 — Core Services', 'Fleet service',          'Build live truck state endpoint: all trucks with GPS, load, status, driver',          'core'),
    ('Phase 2 — Core Services', 'IoT ingestion service',  'Write Pydantic schemas: SensorTelemetry, TruckPosition, RFIDScan',                   'IoT'),
    ('Phase 2 — Core Services', 'IoT ingestion service',  'Build aiomqtt subscriber with TLS, subscribe to all smwcs/+ topics',                 'IoT'),
    ('Phase 2 — Core Services', 'IoT ingestion service',  'Build InfluxDB writer: write_sensor_reading() and write_truck_position()',            'IoT'),
    ('Phase 2 — Core Services', 'IoT ingestion service',  'Build Kafka publisher: bin.sensor.reading, truck.position, bin.fill.critical',        'IoT'),
    ('Phase 2 — Core Services', 'IoT ingestion service',  'Implement critical fill detection: fill_pct ≥90 triggers bin.fill.critical',          'IoT'),
    ('Phase 2 — Core Services', 'IoT ingestion service',  'Test end-to-end: MQTT → InfluxDB → Kafka verified',                                  'IoT'),
    ('Phase 2 — Core Services', 'Alert service',          'Build alert-service Kafka consumer on bin.sensor.reading and truck.telemetry',        'core'),
    ('Phase 2 — Core Services', 'Alert service',          'Implement threshold rules: fill ≥80%, temp ≥60°C, battery <15%, RSSI <-110',         'core'),
    ('Phase 2 — Core Services', 'Alert service',          'Implement truck overload detection: load_kg > capacity_kg * 0.95',                   'core'),
    ('Phase 2 — Core Services', 'Alert service',          'Implement geofence violation using Shapely Point-in-Polygon',                        'core'),
    ('Phase 2 — Core Services', 'Alert service',          'Build AlertRepository: PostgreSQL write and alert.created Kafka publish',             'core'),
    ('Phase 2 — Core Services', 'Alert service',          'Deploy all Phase 2 services to staging, verify via Kong gateway',                    'DevOps'),

    # ── PHASE 3 ──
    ('Phase 3 — Intelligence & Terminals', 'OSRM routing server',       'Download OpenStreetMap .pbf file for target country/region',                       'AI/ML'),
    ('Phase 3 — Intelligence & Terminals', 'OSRM routing server',       'Run OSRM pre-processing: osrm-extract, osrm-partition, osrm-customize',            'AI/ML'),
    ('Phase 3 — Intelligence & Terminals', 'OSRM routing server',       'Start OSRM server, verify /route/v1/driving and /table/v1/driving APIs',           'AI/ML'),
    ('Phase 3 — Intelligence & Terminals', 'OSRM routing server',       'Add OSRM to Docker Compose for local development',                                 'AI/ML'),
    ('Phase 3 — Intelligence & Terminals', 'AI route engine — solver',  'Build ZoneStateManager: in-memory bin fill levels and truck positions per zone',    'AI/ML'),
    ('Phase 3 — Intelligence & Terminals', 'AI route engine — solver',  'Build build_distance_matrix(): calls OSRM Table API, returns seconds matrix',      'AI/ML'),
    ('Phase 3 — Intelligence & Terminals', 'AI route engine — solver',  'Build solve_cvrp(): OR-Tools RoutingModel with capacity constraints',              'AI/ML'),
    ('Phase 3 — Intelligence & Terminals', 'AI route engine — solver',  'Implement collection threshold: only bins with fill_pct ≥70 included',             'AI/ML'),
    ('Phase 3 — Intelligence & Terminals', 'AI route engine — solver',  'Write unit tests: correct assignment, capacity limits, threshold skipping',         'AI/ML'),
    ('Phase 3 — Intelligence & Terminals', 'AI route engine — Kafka',   'Build Kafka consumer loop on bin.sensor.reading, bin.fill.critical, truck events',  'AI/ML'),
    ('Phase 3 — Intelligence & Terminals', 'AI route engine — Kafka',   'Implement 5-min re-optimisation interval per zone (last_optimised timestamp)',      'AI/ML'),
    ('Phase 3 — Intelligence & Terminals', 'AI route engine — Kafka',   'Build route.updated Kafka publish: truck_id, zone_id, ordered bin_ids',            'AI/ML'),
    ('Phase 3 — Intelligence & Terminals', 'AI route engine — Kafka',   'Deploy route-engine to staging, run first CVRP against pilot zone test data',      'AI/ML'),
    ('Phase 3 — Intelligence & Terminals', 'LSTM fill predictor',       'Export 3+ months of bin fill history from InfluxDB to CSV for training',           'AI/ML'),
    ('Phase 3 — Intelligence & Terminals', 'LSTM fill predictor',       'Build prepare_sequences() and train() pipeline using TensorFlow Keras LSTM',       'AI/ML'),
    ('Phase 3 — Intelligence & Terminals', 'LSTM fill predictor',       'Train model, evaluate MAE, save to models/fill_lstm.keras',                        'AI/ML'),
    ('Phase 3 — Intelligence & Terminals', 'Driver terminal service',   'Build TerminalConnectionManager: truck_id → WebSocket map, send(), broadcast()',    'core'),
    ('Phase 3 — Intelligence & Terminals', 'Driver terminal service',   'Build WebSocket AUTH handshake with terminal token verification',                   'core'),
    ('Phase 3 — Intelligence & Terminals', 'Driver terminal service',   'Implement ROUTE_FULL push on connect, ROUTE_DELTA on route.updated event',          'core'),
    ('Phase 3 — Intelligence & Terminals', 'Driver terminal service',   'Handle STOP_COMPLETED: write stop completion to PostgreSQL',                        'core'),
    ('Phase 3 — Intelligence & Terminals', 'Driver terminal service',   'Handle DRIVER_EMERGENCY: create critical alert, notify dashboard immediately',      'core'),
    ('Phase 3 — Intelligence & Terminals', 'Driver terminal service',   'Build Kafka consumer worker: route.updated and alert.driver → WS push',             'core'),
    ('Phase 3 — Intelligence & Terminals', 'Driver terminal Android app','Set up React Native project: navigation, Redux Toolkit, react-native-maps',        'frontend'),
    ('Phase 3 — Intelligence & Terminals', 'Driver terminal Android app','Build LoginScreen: PIN entry and facial recognition',                              'frontend'),
    ('Phase 3 — Intelligence & Terminals', 'Driver terminal Android app','Build WebSocket client: connect with JWT, auto-reconnect with 3s backoff',         'frontend'),
    ('Phase 3 — Intelligence & Terminals', 'Driver terminal Android app','Build offline queue: AsyncStorage FIFO queue, flush on reconnect in order',         'frontend'),
    ('Phase 3 — Intelligence & Terminals', 'Driver terminal Android app','Build HomeScreen: map 60% + StopListPanel + LoadMeter bar',                        'frontend'),
    ('Phase 3 — Intelligence & Terminals', 'Driver terminal Android app','Build StopDetail: bin address, waste type, RFID scan button, notes',               'frontend'),
    ('Phase 3 — Intelligence & Terminals', 'Driver terminal Android app','Build AlertOverlay: full-screen modal requiring acknowledgment tap',                'frontend'),
    ('Phase 3 — Intelligence & Terminals', 'Driver terminal Android app','Test offline: disconnect mid-shift, complete stops, reconnect, verify sync',        'frontend'),

    # ── PHASE 4 ──
    ('Phase 4 — Dashboard & Launch', 'Command dashboard API',     'Build DashboardBroadcaster WebSocket fan-out to all connected clients',             'core'),
    ('Phase 4 — Dashboard & Launch', 'Command dashboard API',     'Build Kafka → WebSocket fanout worker: truck.position, alert.created, route.updated','core'),
    ('Phase 4 — Dashboard & Launch', 'Command dashboard API',     'Build /fleet/live, /bins/fill-heatmap, /routes/active endpoints',                   'core'),
    ('Phase 4 — Dashboard & Launch', 'Command dashboard API',     'Build alerts endpoints: list (with filters), acknowledge, resolve',                  'core'),
    ('Phase 4 — Dashboard & Launch', 'Command dashboard API',     'Build analytics endpoints: daily summary, driver KPIs, zone weekly report',          'core'),
    ('Phase 4 — Dashboard & Launch', 'React.js command dashboard','Set up React.js project: MapLibre GL, Redux Toolkit, React Query, recharts',          'frontend'),
    ('Phase 4 — Dashboard & Launch', 'React.js command dashboard','Build CityMap: bin fill heatmap layer + live truck markers from WebSocket',           'frontend'),
    ('Phase 4 — Dashboard & Launch', 'React.js command dashboard','Build live WebSocket hook: auto-reconnect, dispatches TRUCK_POSITION, ALERT actions', 'frontend'),
    ('Phase 4 — Dashboard & Launch', 'React.js command dashboard','Build RouteMonitor: all active routes progress table with ETA completion',            'frontend'),
    ('Phase 4 — Dashboard & Launch', 'React.js command dashboard','Build AlertFeed: live alert list, severity badges, acknowledge button',               'frontend'),
    ('Phase 4 — Dashboard & Launch', 'React.js command dashboard','Build AnalyticsDashboard: weight charts, driver leaderboard, zone heatmap',           'frontend'),
    ('Phase 4 — Dashboard & Launch', 'React.js command dashboard','Implement RBAC UI: dispatcher vs ops_manager vs city_admin view restrictions',         'frontend'),
    ('Phase 4 — Dashboard & Launch', 'Citizen API',               'Build citizen-api: registration, login, JWT issuance for citizens',                   'core'),
    ('Phase 4 — Dashboard & Launch', 'Citizen API',               'Build personalised schedule endpoint: zone-based calendar for next 30 days',           'core'),
    ('Phase 4 — Dashboard & Launch', 'Citizen API',               'Build bin report: MongoDB write → Kafka publish → alert trigger',                      'core'),
    ('Phase 4 — Dashboard & Launch', 'Citizen API',               'Build truck ETA endpoint: nearest active truck + ETA to citizen address',              'core'),
    ('Phase 4 — Dashboard & Launch', 'Citizen API',               'Build waste classification API: TensorFlow server-side image classifier',              'AI/ML'),
    ('Phase 4 — Dashboard & Launch', 'Citizen mobile app',        'Set up React Native app: navigation, Firebase, react-native-vision-camera',            'frontend'),
    ('Phase 4 — Dashboard & Launch', 'Citizen mobile app',        'Build HomeScreen: collection schedule + countdown + recycling score',                  'frontend'),
    ('Phase 4 — Dashboard & Launch', 'Citizen mobile app',        'Build SortingCameraScreen: on-device TFLite waste classifier with result overlay',     'frontend'),
    ('Phase 4 — Dashboard & Launch', 'Citizen mobile app',        'Build TruckTrackerScreen: live truck map + ETA display',                               'frontend'),
    ('Phase 4 — Dashboard & Launch', 'Citizen mobile app',        'Build ReportBinScreen: camera + GPS pin + description form',                           'frontend'),
    ('Phase 4 — Dashboard & Launch', 'Citizen mobile app',        'Integrate FCM push: collection reminders, truck nearby, schedule changes',              'frontend'),
    ('Phase 4 — Dashboard & Launch', 'Analytics & background jobs','Build analytics-service: Celery app with Redis broker',                               'core'),
    ('Phase 4 — Dashboard & Launch', 'Analytics & background jobs','Build hourly zone aggregation Celery task',                                           'core'),
    ('Phase 4 — Dashboard & Launch', 'Analytics & background jobs','Build daily driver KPI computation task',                                             'core'),
    ('Phase 4 — Dashboard & Launch', 'Analytics & background jobs','Build media-service: image upload to MinIO/S3 with Pillow compression',               'core'),
    ('Phase 4 — Dashboard & Launch', 'Analytics & background jobs','Deploy Celery worker (replicas: 2) and beat scheduler (replicas: 1)',                  'DevOps'),
    ('Phase 4 — Dashboard & Launch', 'Testing & launch',          'Run Locust load test: 500 concurrent users + 5000 sensor simulations for 1 hour',      'DevOps'),
    ('Phase 4 — Dashboard & Launch', 'Testing & launch',          'All 12 services meet ≥75% pytest coverage gate in CI pipeline',                        'DevOps'),
    ('Phase 4 — Dashboard & Launch', 'Testing & launch',          'Complete external penetration test. Fix all high/critical findings',                    'DevOps'),
    ('Phase 4 — Dashboard & Launch', 'Testing & launch',          'Apply Kubernetes NetworkPolicies: default-deny, explicit allow per service pair',       'DevOps'),
    ('Phase 4 — Dashboard & Launch', 'Testing & launch',          'Provision hardened production Kubernetes cluster (separate from staging)',               'DevOps'),
    ('Phase 4 — Dashboard & Launch', 'Testing & launch',          'Move all secrets to Kubernetes Secrets — not YAML files committed to Git',              'DevOps'),
    ('Phase 4 — Dashboard & Launch', 'Testing & launch',          'Configure Grafana dashboards for all 8 critical alert rules',                           'DevOps'),
    ('Phase 4 — Dashboard & Launch', 'Testing & launch',          'Seed production database: all zone boundaries, bins, trucks, drivers',                  'DevOps'),
    ('Phase 4 — Dashboard & Launch', 'Testing & launch',          'Install GPS units on 5 pilot trucks. Verify telemetry flowing in dashboard',            'IoT'),
    ('Phase 4 — Dashboard & Launch', 'Testing & launch',          'Install 50 pilot sensors. Verify fill data in InfluxDB and dashboard',                  'IoT'),
    ('Phase 4 — Dashboard & Launch', 'Testing & launch',          'Production launch checklist completed and signed off by all stakeholders',              'DevOps'),
]

# Track ordering per phase+section
order_map = {}
task_count = 0
for phase_name, section, label, tag in TASKS:
    key = f"{phase_name}|{section}"
    order = order_map.get(key, 0)
    order_map[key] = order + 1

    doc = {
        'project_id': proj_id,
        'label':      label,
        'phase':      phase_name,
        'section':    section,
        'tag':        tag,
        'done':       False,
        'done_at':    None,
        'order':      order,
        'created_at': now,
        'updated_at': now,
    }
    db.tasks.insert_one(doc)
    task_count += 1

print(f"\nSeeded {task_count} tasks across {len(PHASES)} phases")
print(f"Project ID: {proj_id}")
print(f"\nOpen http://localhost:3000 to see your roadmap!")
print("Or use MongoDB Compass to connect to: mongodb://localhost:27017")
print("Database: project_tracker")
