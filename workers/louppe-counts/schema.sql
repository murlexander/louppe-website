-- Louppe usage counts. One running total per event, build channel, and cohort week; nothing per request.
CREATE TABLE IF NOT EXISTS counts (
  event TEXT NOT NULL CHECK (event IN ('opted_in', 'first_mark', 'second_day', 'first_finish', 'first_camera', 'first_photos')),
  channel TEXT NOT NULL CHECK (channel IN ('store', 'direct', 'ios')),
  cohort TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (event, channel, cohort)
) WITHOUT ROWID;
