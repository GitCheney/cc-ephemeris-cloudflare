-- 同步结果记录表。Worker 首次访问时也会自动建表
-- (CREATE TABLE IF NOT EXISTS), 本文件供手动初始化或核对。
-- 每轮 dispatch 记一行 (触发来源/成败/触发时快照各系统
-- 最新历元 JSON), 保留 7 天, 后台监测页显示近 5 天。
CREATE TABLE IF NOT EXISTS sync_runs (
    at INTEGER NOT NULL,
    trigger TEXT NOT NULL,
    ok INTEGER NOT NULL,
    error TEXT,
    snapshot_at INTEGER,
    latest_epochs TEXT,
    PRIMARY KEY (at, trigger)
);
CREATE INDEX IF NOT EXISTS idx_sync_runs_time ON sync_runs (at);
