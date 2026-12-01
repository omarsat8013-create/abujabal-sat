-- SHATER RECEIVER TOOL — مخطط قاعدة البيانات V1
-- كل حاجة بتتحدث من غير إصدار محرك جديد: عائلات/معالجات/موديلات/صيغ/قواعد تحويل.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS processor_families (
  id INTEGER PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,            -- sunplus, gx, ali, montage...
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  notes TEXT,
  verified INTEGER NOT NULL DEFAULT 0   -- 0 = مش مدعوم رسميًا (قاعدة: مفيش دعم بدون ملفات اختبار)
);

CREATE TABLE IF NOT EXISTS processors (
  id INTEGER PRIMARY KEY,
  family_id INTEGER NOT NULL REFERENCES processor_families(id),
  code TEXT NOT NULL UNIQUE,            -- sunplus.db15, gx6605s...
  name_ar TEXT, name_en TEXT,
  verified INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS receiver_brands (
  id INTEGER PRIMARY KEY,
  name_ar TEXT, name_en TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS receiver_models (
  id INTEGER PRIMARY KEY,
  brand_id INTEGER REFERENCES receiver_brands(id),
  model TEXT NOT NULL,
  processor_id INTEGER REFERENCES processors(id),
  notes TEXT,
  UNIQUE(brand_id, model)
);

CREATE TABLE IF NOT EXISTS file_formats (
  id INTEGER PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,            -- sunplus_db15, goldenmenu...
  name_ar TEXT, name_en TEXT,
  processor_id INTEGER REFERENCES processors(id),
  container INTEGER NOT NULL DEFAULT 0, -- 0 = ملف مباشر، 1 = داخل أرشيف
  notes TEXT,
  verified INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS format_signatures (
  id INTEGER PRIMARY KEY,
  format_id INTEGER NOT NULL REFERENCES file_formats(id),
  offset INTEGER NOT NULL DEFAULT 0,
  magic_hex TEXT NOT NULL,              -- 64623135 = db15
  mask_hex TEXT,
  min_size INTEGER, max_size INTEGER,
  weight REAL NOT NULL DEFAULT 1.0
);

CREATE TABLE IF NOT EXISTS format_profiles (
  id INTEGER PRIMARY KEY,
  format_id INTEGER NOT NULL REFERENCES file_formats(id),
  code TEXT NOT NULL,                   -- normal / multistream_v1 / combo_108
  header_size INTEGER,
  satellite_record INTEGER,
  transponder_record INTEGER,
  channel_record INTEGER,
  channel_name_offset INTEGER,
  channel_name_length INTEGER,
  encoding TEXT,
  notes TEXT,
  verified INTEGER NOT NULL DEFAULT 0,
  UNIQUE(format_id, code)
);

CREATE TABLE IF NOT EXISTS conversion_rules (
  id INTEGER PRIMARY KEY,
  from_format_id INTEGER NOT NULL REFERENCES file_formats(id),
  to_format_id INTEGER NOT NULL REFERENCES file_formats(id),
  status TEXT NOT NULL DEFAULT 'unsupported',  -- full / partial / unsupported
  rules_json TEXT,
  verified INTEGER NOT NULL DEFAULT 0,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS compatibility_matrix (
  id INTEGER PRIMARY KEY,
  format_id INTEGER REFERENCES file_formats(id),
  model_id INTEGER REFERENCES receiver_models(id),
  status TEXT NOT NULL DEFAULT 'unsupported',
  evidence TEXT,                        -- ملف اختبار حقيقي أو NULL
  UNIQUE(format_id, model_id)
);

CREATE TABLE IF NOT EXISTS channel_records (
  id INTEGER PRIMARY KEY,
  file_version_id INTEGER NOT NULL REFERENCES file_history(id),
  index_no INTEGER NOT NULL,
  name TEXT, kind TEXT,
  transponder_index INTEGER,
  name_offset INTEGER,
  raw_hex TEXT
);

CREATE TABLE IF NOT EXISTS satellite_records (
  id INTEGER PRIMARY KEY,
  file_version_id INTEGER NOT NULL REFERENCES file_history(id),
  index_no INTEGER NOT NULL,
  name TEXT, position_deg REAL,
  name_offset INTEGER
);

CREATE TABLE IF NOT EXISTS transponder_records (
  id INTEGER PRIMARY KEY,
  file_version_id INTEGER NOT NULL REFERENCES file_history(id),
  index_no INTEGER NOT NULL,
  frequency INTEGER, symbol_rate INTEGER, polarity TEXT,
  satellite_index INTEGER, name TEXT, offset INTEGER
);

CREATE TABLE IF NOT EXISTS remote_codes (
  id INTEGER PRIMARY KEY,
  model_id INTEGER REFERENCES receiver_models(id),
  code_set TEXT, codes_json TEXT, source TEXT
);

CREATE TABLE IF NOT EXISTS file_history (
  id INTEGER PRIMARY KEY,
  original_path TEXT NOT NULL,
  original_name TEXT NOT NULL,
  sha256 TEXT NOT NULL,
  size INTEGER NOT NULL,
  stored_path TEXT NOT NULL,
  format_code TEXT,
  profile_code TEXT,
  imported_at TEXT NOT NULL,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS backups (
  id INTEGER PRIMARY KEY,
  file_version_id INTEGER NOT NULL REFERENCES file_history(id),
  kind TEXT NOT NULL,                   -- original / before_edit / before_write
  path TEXT NOT NULL,
  sha256 TEXT NOT NULL,
  size INTEGER NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS operation_logs (
  id INTEGER PRIMARY KEY,
  ts TEXT NOT NULL,
  action TEXT NOT NULL,
  file_version_id INTEGER REFERENCES file_history(id),
  detail TEXT
);

CREATE TABLE IF NOT EXISTS plugin_registry (
  id INTEGER PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL,                   -- processor / format / protocol / conversion
  version TEXT,
  signature TEXT,
  permissions TEXT,
  enabled INTEGER NOT NULL DEFAULT 1,
  tested INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS test_fixtures (
  id INTEGER PRIMARY KEY,
  path TEXT NOT NULL,
  sha256 TEXT NOT NULL,
  format_code TEXT,
  profile_code TEXT,
  readonly INTEGER NOT NULL DEFAULT 1,
  expected_json TEXT,
  added_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_channels_version ON channel_records(file_version_id, index_no);
CREATE INDEX IF NOT EXISTS idx_tp_version ON transponder_records(file_version_id, index_no);
CREATE INDEX IF NOT EXISTS idx_sat_version ON satellite_records(file_version_id, index_no);
CREATE INDEX IF NOT EXISTS idx_history_sha ON file_history(sha256);
