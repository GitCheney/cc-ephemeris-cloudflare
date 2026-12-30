-- 数据源更新监测表。Worker 首次访问时也会自动建表
-- (CREATE TABLE IF NOT EXISTS), 本文件供手动初始化或核对。
-- 只记指纹变化事件, 保留 7 天; 监测指纹与开始时刻存 state 表
-- (monitor_fp:<source> / monitor_started_at)。
CREATE TABLE IF NOT EXISTS source_updates (
    source TEXT NOT NULL,
    detected_at INTEGER NOT NULL,
    last_modified INTEGER,
    etag TEXT,
    size INTEGER,
    PRIMARY KEY (source, detected_at)
);
CREATE INDEX IF NOT EXISTS idx_source_updates_time
    ON source_updates (detected_at);
