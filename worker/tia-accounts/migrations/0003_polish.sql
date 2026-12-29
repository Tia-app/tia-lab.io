-- نسخهٔ دوم گفتگو و حساب کاربری. بعد از 0001 و 0002 یک بار اجرا شود.
ALTER TABLE user_profiles ADD COLUMN bio TEXT NOT NULL DEFAULT '';
ALTER TABLE user_profiles ADD COLUMN last_seen INTEGER NOT NULL DEFAULT 0;
-- چه کسی می‌تواند گفتگوی خصوصی تازه شروع کند: shared (هم‌گروهی‌ها) | everyone | nobody
ALTER TABLE user_profiles ADD COLUMN dm_policy TEXT NOT NULL DEFAULT 'shared';
ALTER TABLE chats ADD COLUMN about TEXT NOT NULL DEFAULT '';
ALTER TABLE chats ADD COLUMN pinned_message INTEGER;
ALTER TABLE chat_members ADD COLUMN pinned INTEGER NOT NULL DEFAULT 0;
ALTER TABLE chat_members ADD COLUMN muted INTEGER NOT NULL DEFAULT 0;
ALTER TABLE chat_members ADD COLUMN typing_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE messages ADD COLUMN meta TEXT;
ALTER TABLE messages ADD COLUMN forwarded INTEGER NOT NULL DEFAULT 0;
CREATE TABLE poll_votes (
  message_id INTEGER NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  choice INTEGER NOT NULL,
  PRIMARY KEY (message_id, user_id)
);
CREATE TABLE activity_days (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  PRIMARY KEY (user_id, day)
);
