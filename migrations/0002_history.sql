-- 星历历元历史: 同步脚本每轮 INSERT OR IGNORE 写入, 保留 30 天。
-- Worker 首次访问详情接口时也会自动建表, 本文件供手动初始化核对。
CREATE TABLE IF NOT EXISTS ephemeris_history (
  sv TEXT NOT NULL,
  eph_type TEXT NOT NULL DEFAULT '',
  epoch INTEGER NOT NULL,
  received_at INTEGER NOT NULL,
  doc TEXT NOT NULL,
  PRIMARY KEY (sv, eph_type, epoch)
);
