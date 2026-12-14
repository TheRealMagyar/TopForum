CREATE TABLE IF NOT EXISTS app_documents (
  collection TEXT NOT NULL,
  id TEXT NOT NULL,
  doc JSONB NOT NULL,
  PRIMARY KEY (collection, id)
);

CREATE TABLE IF NOT EXISTS app_files (
  bucket TEXT NOT NULL,
  object_name TEXT NOT NULL,
  content_type TEXT,
  data BYTEA NOT NULL,
  PRIMARY KEY (bucket, object_name)
);
