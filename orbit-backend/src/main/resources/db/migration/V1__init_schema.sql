-- ============================================
-- V1: Core Schema
-- ============================================

-- ─── Enum Types ───
CREATE TYPE user_role AS ENUM ('USER', 'ADMIN');
CREATE TYPE vote_type AS ENUM ('UP', 'DOWN');
CREATE TYPE target_type AS ENUM ('POST', 'COMMENT');
CREATE TYPE report_status AS ENUM ('PENDING', 'REVIEWED', 'RESOLVED');
CREATE TYPE notification_type AS ENUM ('COMMENT', 'REPLY', 'TRENDING', 'EXPIRING');
CREATE TYPE moderation_status AS ENUM ('SAFE', 'SPAM', 'SCAM', 'HARASSMENT', 'ABUSE', 'REPEATED_AD');

-- ─── Users ───
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    phone_hash      VARCHAR(64)  NOT NULL,
    alias           VARCHAR(50)  NOT NULL,
    firebase_uid    VARCHAR(128) NOT NULL UNIQUE,
    role            user_role    NOT NULL DEFAULT 'USER',
    location        GEOGRAPHY(POINT, 4326),
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    last_active     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    banned          BOOLEAN      NOT NULL DEFAULT FALSE
);

-- ─── Categories ───
CREATE TABLE categories (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            VARCHAR(50)  NOT NULL UNIQUE,
    icon            VARCHAR(10),
    sort_order      INTEGER      NOT NULL DEFAULT 0,
    active          BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ─── Posts ───
CREATE TABLE posts (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content         TEXT         NOT NULL,
    category_id     UUID         REFERENCES categories(id) ON DELETE SET NULL,
    location        GEOGRAPHY(POINT, 4326) NOT NULL,
    radius_meters   INTEGER      NOT NULL DEFAULT 1000,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    expires_at      TIMESTAMPTZ  NOT NULL,
    upvotes         INTEGER      NOT NULL DEFAULT 0,
    downvotes       INTEGER      NOT NULL DEFAULT 0,
    comments_count  INTEGER      NOT NULL DEFAULT 0,
    user_alias      VARCHAR(50)  NOT NULL,
    boosted         BOOLEAN      NOT NULL DEFAULT FALSE,
    flagged         BOOLEAN      NOT NULL DEFAULT FALSE,
    flag_reason     VARCHAR(255),
    moderation      moderation_status NOT NULL DEFAULT 'SAFE',
    embedding       vector(768)
);

-- ─── Comments ───
CREATE TABLE comments (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id             UUID         NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    user_id             UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    parent_comment_id   UUID         REFERENCES comments(id) ON DELETE CASCADE,
    content             TEXT         NOT NULL,
    user_alias          VARCHAR(50)  NOT NULL,
    upvotes             INTEGER      NOT NULL DEFAULT 0,
    depth               INTEGER      NOT NULL DEFAULT 0,
    flagged             BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ─── Votes ───
CREATE TABLE votes (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_id       UUID         NOT NULL,
    target_type     target_type  NOT NULL,
    vote_type       vote_type    NOT NULL,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_votes_user_target UNIQUE (user_id, target_id, target_type)
);

-- ─── Reports ───
CREATE TABLE reports (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reporter_id     UUID          NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_id       UUID          NOT NULL,
    target_type     target_type   NOT NULL,
    reason          VARCHAR(100)  NOT NULL,
    description     TEXT,
    status          report_status NOT NULL DEFAULT 'PENDING',
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    resolved_at     TIMESTAMPTZ
);

-- ─── Notifications ───
CREATE TABLE notifications (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID              NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type            notification_type NOT NULL,
    reference_id    UUID,
    message         TEXT              NOT NULL,
    read            BOOLEAN           NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ       NOT NULL DEFAULT NOW()
);


-- ═══════════════════════════════════════════
-- Indexes
-- ═══════════════════════════════════════════

-- Spatial (PostGIS GiST)
CREATE INDEX idx_posts_location   ON posts USING GIST (location);
CREATE INDEX idx_users_location   ON users USING GIST (location);

-- Posts
CREATE INDEX idx_posts_expires_at ON posts (expires_at) WHERE flagged = FALSE;
CREATE INDEX idx_posts_created_at ON posts (created_at DESC);
CREATE INDEX idx_posts_category   ON posts (category_id);
CREATE INDEX idx_posts_user       ON posts (user_id);

-- Semantic search (pgvector HNSW — works on empty tables)
CREATE INDEX idx_posts_embedding  ON posts USING hnsw (embedding vector_cosine_ops);

-- Comments
CREATE INDEX idx_comments_post    ON comments (post_id, created_at);
CREATE INDEX idx_comments_parent  ON comments (parent_comment_id);
CREATE INDEX idx_comments_user    ON comments (user_id);

-- Votes
CREATE INDEX idx_votes_target     ON votes (target_id, target_type);
CREATE INDEX idx_votes_user       ON votes (user_id);

-- Notifications
CREATE INDEX idx_notifications_user ON notifications (user_id, read, created_at DESC);

-- Reports
CREATE INDEX idx_reports_status   ON reports (status, created_at DESC);
CREATE INDEX idx_reports_target   ON reports (target_id, target_type);

-- Users
CREATE INDEX idx_users_firebase   ON users (firebase_uid);
CREATE INDEX idx_users_banned     ON users (banned) WHERE banned = TRUE;


-- ═══════════════════════════════════════════
-- Triggers
-- ═══════════════════════════════════════════

CREATE OR REPLACE FUNCTION update_post_vote_counts()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'DELETE' AND OLD.target_type = 'POST') OR
       (TG_OP IN ('INSERT','UPDATE') AND NEW.target_type = 'POST') THEN
        UPDATE posts SET
            upvotes   = (SELECT COUNT(*) FROM votes WHERE target_id = COALESCE(NEW.target_id, OLD.target_id) AND target_type = 'POST' AND vote_type = 'UP'),
            downvotes = (SELECT COUNT(*) FROM votes WHERE target_id = COALESCE(NEW.target_id, OLD.target_id) AND target_type = 'POST' AND vote_type = 'DOWN')
        WHERE id = COALESCE(NEW.target_id, OLD.target_id);
    END IF;
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_comment_vote_counts()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'DELETE' AND OLD.target_type = 'COMMENT') OR
       (TG_OP IN ('INSERT','UPDATE') AND NEW.target_type = 'COMMENT') THEN
        UPDATE comments SET
            upvotes = (SELECT COUNT(*) FROM votes WHERE target_id = COALESCE(NEW.target_id, OLD.target_id) AND target_type = 'COMMENT' AND vote_type = 'UP')
        WHERE id = COALESCE(NEW.target_id, OLD.target_id);
    END IF;
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_post_comment_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE posts SET comments_count = comments_count + 1 WHERE id = NEW.post_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE posts SET comments_count = comments_count - 1 WHERE id = OLD.post_id;
    END IF;
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_votes_post_counts
    AFTER INSERT OR UPDATE OR DELETE ON votes
    FOR EACH ROW EXECUTE FUNCTION update_post_vote_counts();

CREATE TRIGGER trg_votes_comment_counts
    AFTER INSERT OR UPDATE OR DELETE ON votes
    FOR EACH ROW EXECUTE FUNCTION update_comment_vote_counts();

CREATE TRIGGER trg_comments_count
    AFTER INSERT OR DELETE ON comments
    FOR EACH ROW EXECUTE FUNCTION update_post_comment_count();
