-- امکانات بیشتر گفتگو. بعد از 0001 تا 0003 یک بار اجرا شود.
ALTER TABLE user_profiles ADD COLUMN hide_online INTEGER NOT NULL DEFAULT 0;
ALTER TABLE user_profiles ADD COLUMN hide_read INTEGER NOT NULL DEFAULT 0;
ALTER TABLE chats ADD COLUMN photo TEXT;
ALTER TABLE chats ADD COLUMN ttl INTEGER NOT NULL DEFAULT 0;
ALTER TABLE chats ADD COLUMN slow INTEGER NOT NULL DEFAULT 0;
ALTER TABLE chats ADD COLUMN no_media INTEGER NOT NULL DEFAULT 0;
ALTER TABLE chat_members ADD COLUMN archived INTEGER NOT NULL DEFAULT 0;
ALTER TABLE chat_members ADD COLUMN cleared_id INTEGER NOT NULL DEFAULT 0;
ALTER TABLE messages ADD COLUMN expires_at INTEGER;
ALTER TABLE messages ADD COLUMN fwd_name TEXT;
CREATE INDEX idx_messages_expiry ON messages(expires_at) WHERE expires_at IS NOT NULL;
CREATE TABLE scheduled (
  id TEXT PRIMARY KEY,
  chat_id TEXT NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
  sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  reply_to INTEGER,
  send_at INTEGER NOT NULL
);
CREATE INDEX idx_scheduled_due ON scheduled(send_at);
