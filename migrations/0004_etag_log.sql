-- 独立 5 分钟 ETag 记录表。Worker 首次访问时也会自动建表
-- (CREATE TABLE IF NOT EXISTS), 本文件供手动初始化或核对。
-- 每 5 分钟对全部数据源 HEAD 一次, 每次检查记一行 (含失败),
-- 与更新监测 source_updates 完全独立, 保留 7 天; 本路指纹与
-- 开始时刻存 state 表 (etag_log_fp:<source> / etag_log_started_at)。
CREATE TABLE IF NOT EXISTS etag_checks (
    source TEXT NOT NULL,
    checked_at INTEGER NOT NULL,
    url TEXT NOT NULL,
    http_status INTEGER,
    ok INTEGER NOT NULL,
    error TEXT,
    etag TEXT,
    last_modified INTEGER,
    size INTEGER,
    fingerprint TEXT,
    changed INTEGER,
    PRIMARY KEY (source, checked_at)
);
CREATE INDEX IF NOT EXISTS idx_etag_checks_time
    ON etag_checks (checked_at);
