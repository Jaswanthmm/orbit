# Orbit — Hyperlocal Anonymous Social Discovery Platform

Production-grade MVP implementation plan covering system architecture, database schema, backend, frontend, AI, auth, and deployment.

---

## User Review Required

> [!IMPORTANT]
> **Firebase Configuration**: You will need to provide your own Firebase project credentials (service account JSON for backend, Firebase config object for frontend). The plan scaffolds placeholders for these.

> [!IMPORTANT]
> **Gemini API Key**: A Gemini API key is required for AI features (semantic search, similar discussion detection, moderation). The plan uses environment variables for this.

> [!IMPORTANT]
> **PostgreSQL + PostGIS**: The Docker setup includes PostGIS-enabled PostgreSQL. If you want to use a managed database instead, let me know and I'll adjust the configuration.

> [!WARNING]
> **Tailwind CSS**: You specified Tailwind CSS in the tech stack. I'll use it as requested, though your design reference images suggest a highly custom aesthetic that may need significant custom CSS on top of Tailwind utilities.

---

## Open Questions

> [!IMPORTANT]
> **Mobile vs Desktop**: The reference images appear mobile-focused. Should the MVP target mobile-first responsive, or should it be desktop-first? I'll proceed with **mobile-first responsive** unless you say otherwise.

> [!IMPORTANT]
> **Firebase Project**: Do you already have a Firebase project set up with Phone Authentication enabled, or should I include setup instructions?

> [!IMPORTANT]
> **Gemini Model**: Which Gemini model should I use? I'll default to `gemini-2.0-flash` for speed/cost balance.

---

## 1. System Architecture

```mermaid
graph TB
    subgraph Client["Frontend (React + Three.js)"]
        UI["React UI Layer"]
        R3F["React Three Fiber (3D Space)"]
        RQ["React Query (Data Fetching)"]
        WS_C["WebSocket Client"]
        FB_C["Firebase Auth SDK"]
    end

    subgraph Gateway["API Gateway / Spring Boot"]
        SC["Spring Security (JWT Filter)"]
        REST["REST Controllers"]
        WS_S["WebSocket Handler (STOMP)"]
        SVC["Service Layer"]
        AI_SVC["AI Service (Gemini)"]
        REPO["Repository Layer (Spring Data JPA)"]
    end

    subgraph Data["Data Layer"]
        PG["PostgreSQL + PostGIS"]
        FB_A["Firebase Admin SDK"]
    end

    subgraph External["External Services"]
        GEMINI["Gemini API"]
        FB["Firebase Auth"]
    end

    UI --> RQ
    UI --> R3F
    RQ --> REST
    WS_C --> WS_S
    FB_C --> FB
    SC --> FB_A
    FB_A --> FB
    REST --> SC
    REST --> SVC
    SVC --> AI_SVC
    SVC --> REPO
    AI_SVC --> GEMINI
    REPO --> PG
```

### Key Architecture Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Auth | Firebase Phone OTP → JWT | Stateless, scalable, no password management |
| Spatial Queries | PostGIS `ST_DWithin` | Hardware-accelerated geo queries, industry standard |
| Real-time | WebSocket (STOMP) | Bi-directional for live updates, Spring Boot native |
| AI | Gemini API (server-side) | Semantic search, moderation, similarity detection |
| 3D Rendering | React Three Fiber | React-native integration with Three.js |
| State Management | React Query + Zustand | Server state (RQ) + client state (Zustand) |

---

## 2. Database Schema

```mermaid
erDiagram
    users {
        uuid id PK
        varchar phone_hash "SHA-256 of phone"
        varchar alias "e.g. Blue Panda"
        varchar firebase_uid UK
        varchar role "USER | ADMIN"
        geography location "PostGIS POINT"
        timestamp created_at
        timestamp last_active
        boolean banned
    }

    posts {
        uuid id PK
        uuid user_id FK
        text content
        varchar category
        geography location "PostGIS POINT"
        integer radius_meters
        timestamp created_at
        timestamp expires_at
        integer upvotes
        integer downvotes
        integer comments_count
        varchar user_alias
        boolean boosted
        boolean flagged
        varchar flag_reason
        vector embedding "pgvector 768-dim"
    }

    comments {
        uuid id PK
        uuid post_id FK
        uuid user_id FK
        uuid parent_comment_id FK "nullable, for threading"
        text content
        varchar user_alias
        integer upvotes
        integer depth
        boolean flagged
        timestamp created_at
    }

    votes {
        uuid id PK
        uuid user_id FK
        uuid target_id "post or comment ID"
        varchar target_type "POST | COMMENT"
        varchar vote_type "UP | DOWN"
        timestamp created_at
    }

    categories {
        uuid id PK
        varchar name UK
        varchar icon
        integer sort_order
        boolean active
        timestamp created_at
    }

    reports {
        uuid id PK
        uuid reporter_id FK
        uuid target_id
        varchar target_type "POST | COMMENT | USER"
        varchar reason
        text description
        varchar status "PENDING | REVIEWED | RESOLVED"
        timestamp created_at
        timestamp resolved_at
    }

    notifications {
        uuid id PK
        uuid user_id FK
        varchar type "COMMENT | REPLY | TRENDING | EXPIRING"
        uuid reference_id
        text message
        boolean read
        timestamp created_at
    }

    users ||--o{ posts : creates
    users ||--o{ comments : writes
    users ||--o{ votes : casts
    users ||--o{ reports : submits
    users ||--o{ notifications : receives
    posts ||--o{ comments : has
    posts ||--o{ votes : receives
    comments ||--o{ comments : threads
    comments ||--o{ votes : receives
    categories ||--o{ posts : categorizes
```

### Key Schema Details

- **PostGIS Geography columns** on `users.location` and `posts.location` for spatial indexing
- **pgvector extension** for `posts.embedding` — stores Gemini text embeddings for semantic search
- **Composite unique constraint** on `votes(user_id, target_id, target_type)` to prevent duplicate votes
- **GiST spatial index** on `posts.location` for `ST_DWithin` queries
- **Phone numbers stored as SHA-256 hashes** — only Firebase UID links to the real number (admin-accessible via Firebase Admin SDK)

---

## 3. Project Structure

### Backend (`orbit-backend/`)

```
orbit-backend/
├── src/main/java/com/orbit/
│   ├── OrbitApplication.java
│   ├── config/
│   │   ├── SecurityConfig.java
│   │   ├── WebSocketConfig.java
│   │   ├── CorsConfig.java
│   │   ├── FirebaseConfig.java
│   │   └── GeminiConfig.java
│   ├── security/
│   │   ├── FirebaseAuthFilter.java
│   │   └── FirebaseTokenVerifier.java
│   ├── controller/
│   │   ├── PostController.java
│   │   ├── CommentController.java
│   │   ├── VoteController.java
│   │   ├── CategoryController.java
│   │   ├── SearchController.java
│   │   ├── AuthController.java
│   │   ├── NotificationController.java
│   │   ├── AdminController.java
│   │   └── ReportController.java
│   ├── service/
│   │   ├── PostService.java
│   │   ├── CommentService.java
│   │   ├── VoteService.java
│   │   ├── CategoryService.java
│   │   ├── SearchService.java
│   │   ├── UserService.java
│   │   ├── NotificationService.java
│   │   ├── ModerationService.java
│   │   ├── GeminiService.java
│   │   ├── EmbeddingService.java
│   │   ├── RankingService.java
│   │   └── AdminService.java
│   ├── repository/
│   │   ├── PostRepository.java
│   │   ├── CommentRepository.java
│   │   ├── VoteRepository.java
│   │   ├── CategoryRepository.java
│   │   ├── UserRepository.java
│   │   ├── NotificationRepository.java
│   │   └── ReportRepository.java
│   ├── model/
│   │   ├── entity/
│   │   │   ├── User.java
│   │   │   ├── Post.java
│   │   │   ├── Comment.java
│   │   │   ├── Vote.java
│   │   │   ├── Category.java
│   │   │   ├── Report.java
│   │   │   └── Notification.java
│   │   ├── dto/
│   │   │   ├── PostDTO.java
│   │   │   ├── CreatePostRequest.java
│   │   │   ├── CommentDTO.java
│   │   │   ├── CreateCommentRequest.java
│   │   │   ├── VoteRequest.java
│   │   │   ├── SearchRequest.java
│   │   │   ├── SearchResponse.java
│   │   │   ├── NearbyPostsRequest.java
│   │   │   ├── UserDTO.java
│   │   │   ├── AuthResponse.java
│   │   │   ├── ReportRequest.java
│   │   │   ├── AdminUserDTO.java
│   │   │   └── AnalyticsDTO.java
│   │   └── enums/
│   │       ├── VoteType.java
│   │       ├── TargetType.java
│   │       ├── ReportStatus.java
│   │       ├── NotificationType.java
│   │       └── UserRole.java
│   ├── websocket/
│   │   ├── PostUpdateHandler.java
│   │   └── NotificationHandler.java
│   ├── scheduler/
│   │   ├── PostExpirationScheduler.java
│   │   └── TrendingCalculatorScheduler.java
│   └── exception/
│       ├── GlobalExceptionHandler.java
│       ├── ResourceNotFoundException.java
│       └── UnauthorizedException.java
├── src/main/resources/
│   ├── application.yml
│   ├── application-dev.yml
│   ├── application-prod.yml
│   └── db/migration/
│       ├── V1__init_schema.sql
│       ├── V2__seed_categories.sql
│       └── V3__add_pgvector.sql
├── Dockerfile
├── pom.xml
└── .env.example
```

### Frontend (`orbit-frontend/`)

```
orbit-frontend/
├── public/
│   └── index.html
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── config/
│   │   ├── firebase.ts
│   │   ├── api.ts
│   │   └── queryClient.ts
│   ├── store/
│   │   └── useOrbitStore.ts          (Zustand global state)
│   ├── hooks/
│   │   ├── useGeolocation.ts
│   │   ├── usePosts.ts
│   │   ├── useSearch.ts
│   │   ├── useAuth.ts
│   │   ├── useWebSocket.ts
│   │   └── useVote.ts
│   ├── services/
│   │   ├── postService.ts
│   │   ├── commentService.ts
│   │   ├── searchService.ts
│   │   ├── authService.ts
│   │   ├── voteService.ts
│   │   └── adminService.ts
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppShell.tsx          (Main layout wrapper)
│   │   │   ├── SearchBar.tsx
│   │   │   ├── FilterPanel.tsx
│   │   │   ├── CreatePostBar.tsx
│   │   │   ├── RadiusSelector.tsx
│   │   │   └── NavigationBar.tsx
│   │   ├── space/
│   │   │   ├── DiscoverySpace.tsx    (R3F Canvas root)
│   │   │   ├── OrbitScene.tsx        (Scene setup, camera, lights)
│   │   │   ├── PostCard3D.tsx        (Individual floating card)
│   │   │   ├── OrbitalGrid.tsx       (Background wireframe sphere/topo)
│   │   │   ├── ParticleField.tsx     (Ambient star particles)
│   │   │   └── CameraController.tsx  (Scroll/drag navigation)
│   │   ├── post/
│   │   │   ├── PostDetailModal.tsx
│   │   │   ├── CreatePostModal.tsx
│   │   │   ├── PostCard2D.tsx        (Fallback flat card)
│   │   │   └── SimilarPostSuggestion.tsx
│   │   ├── comment/
│   │   │   ├── CommentThread.tsx
│   │   │   ├── CommentItem.tsx
│   │   │   └── CommentInput.tsx
│   │   ├── auth/
│   │   │   ├── PhoneInput.tsx
│   │   │   ├── OTPVerification.tsx
│   │   │   └── AuthModal.tsx
│   │   ├── admin/
│   │   │   ├── AdminDashboard.tsx
│   │   │   ├── UserManagement.tsx
│   │   │   ├── CategoryManagement.tsx
│   │   │   ├── ReportManagement.tsx
│   │   │   └── AnalyticsPanel.tsx
│   │   └── ui/
│   │       ├── GlassCard.tsx
│   │       ├── GlowButton.tsx
│   │       ├── Badge.tsx
│   │       ├── Modal.tsx
│   │       ├── Toast.tsx
│   │       └── LoadingOrb.tsx
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── PostPage.tsx
│   │   ├── AdminPage.tsx
│   │   └── AuthPage.tsx
│   ├── types/
│   │   ├── post.ts
│   │   ├── comment.ts
│   │   ├── user.ts
│   │   ├── search.ts
│   │   └── admin.ts
│   └── utils/
│       ├── distance.ts
│       ├── timeAgo.ts
│       ├── aliasGenerator.ts
│       └── rankingScore.ts
├── tailwind.config.ts
├── postcss.config.js
├── tsconfig.json
├── vite.config.ts
├── package.json
├── Dockerfile
└── .env.example
```

---

## 4. API Specification

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/verify` | Verify Firebase token, create/return user |

### Posts

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/posts/nearby` | Get posts within radius (`lat`, `lng`, `radius`) |
| GET | `/api/posts/{id}` | Get single post with comments |
| POST | `/api/posts` | Create new post |
| DELETE | `/api/posts/{id}` | Delete own post |
| POST | `/api/posts/{id}/vote` | Upvote/downvote a post |
| POST | `/api/posts/{id}/report` | Report a post |

### Comments

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/posts/{postId}/comments` | Get threaded comments |
| POST | `/api/posts/{postId}/comments` | Create comment (optional `parentCommentId`) |
| POST | `/api/comments/{id}/vote` | Vote on a comment |
| POST | `/api/comments/{id}/report` | Report a comment |

### Search

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/search` | Semantic search (`query`, `lat`, `lng`, `radius`) |
| POST | `/api/search/similar` | Find similar discussions while typing |

### Categories

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | List all active categories |

### Notifications

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | Get user notifications |
| PUT | `/api/notifications/{id}/read` | Mark notification as read |

### Admin

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/users` | List all users (paginated) |
| PUT | `/api/admin/users/{id}/ban` | Ban/unban a user |
| GET | `/api/admin/reports` | List reports (paginated, filterable) |
| PUT | `/api/admin/reports/{id}` | Resolve a report |
| POST | `/api/admin/categories` | Create category |
| PUT | `/api/admin/categories/{id}` | Update category |
| DELETE | `/api/admin/categories/{id}` | Delete category |
| GET | `/api/admin/analytics` | Get analytics data |

### WebSocket Endpoints

| Channel | Description |
|---------|-------------|
| `/topic/posts/{radius}` | New/updated posts within radius |
| `/user/queue/notifications` | Personal notifications |

---

## 5. Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant FE as React Frontend
    participant FB as Firebase Auth
    participant BE as Spring Boot
    participant DB as PostgreSQL

    U->>FE: Enter phone number
    FE->>FB: signInWithPhoneNumber()
    FB-->>U: Send OTP SMS
    U->>FE: Enter OTP code
    FE->>FB: confirm(otp)
    FB-->>FE: Firebase ID Token
    FE->>BE: POST /api/auth/verify (Bearer token)
    BE->>FB: Verify ID Token (Admin SDK)
    FB-->>BE: Decoded token (uid, phone)
    BE->>DB: Find or create user
    Note over BE: Generate alias if new user
    BE-->>FE: { user, alias, role }
    FE->>FE: Store token, redirect to Home
```

### Security Architecture

- **Firebase ID Token** sent as `Authorization: Bearer <token>` on every request
- **FirebaseAuthFilter** (Spring Security filter) validates token on each request
- **No session state** — fully stateless JWT-based auth
- **Phone number hashed** with SHA-256 before storage — only Firebase Admin SDK can retrieve the real number
- **Admin role** checked via `@PreAuthorize("hasRole('ADMIN')")` on admin endpoints

---

## 6. Geolocation Architecture

### Spatial Query Strategy

```sql
-- Core nearby posts query using PostGIS
SELECT p.* FROM posts p
WHERE ST_DWithin(
    p.location,
    ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography,
    :radiusMeters
)
AND p.expires_at > NOW()
AND p.flagged = false
ORDER BY ranking_score DESC
LIMIT :limit;
```

### Indexing Strategy

```sql
-- GiST index for spatial queries (critical for performance)
CREATE INDEX idx_posts_location ON posts USING GIST (location);

-- Composite index for expiration + spatial
CREATE INDEX idx_posts_active ON posts (expires_at) WHERE flagged = false;

-- pgvector index for semantic search
CREATE INDEX idx_posts_embedding ON posts USING ivfflat (embedding vector_cosine_ops);
```

### Ranking Formula (implemented in `RankingService.java`)

```
score = (upvotes - downvotes) * 1.0
      + comments_count * 1.5
      + freshness_decay(created_at) * 2.0    // exponential decay over hours
      + proximity_bonus(distance) * 3.0       // closer = higher bonus
      + (boosted ? 5.0 : 0.0)
```

---

## 7. AI Integration Architecture

### Gemini Service Functions

| Function | Trigger | Gemini API Usage |
|----------|---------|------------------|
| **Generate Embedding** | On post creation | `embedding-001` model → 768-dim vector stored in pgvector |
| **Semantic Search** | On search query | Embed query → cosine similarity against post embeddings |
| **Similar Detection** | While user types (debounced) | Embed draft → find top-3 similar posts within radius |
| **Content Moderation** | On post/comment creation | `gemini-2.0-flash` prompt to classify content safety |

### Moderation Prompt Template

```
Analyze the following user-generated content for a hyperlocal community platform.
Classify as: SAFE, SPAM, SCAM, HARASSMENT, ABUSE, or REPEATED_AD.
Respond with JSON: {"classification": "...", "confidence": 0.0-1.0, "reason": "..."}

Content: "{content}"
```

### Semantic Search Flow

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant BE as Backend
    participant G as Gemini API
    participant DB as PostgreSQL

    U->>FE: Type "AI Jobs"
    FE->>BE: POST /api/search { query, lat, lng, radius }
    BE->>G: Embed("AI Jobs") → vector
    G-->>BE: [0.12, -0.34, ...]
    BE->>DB: SELECT * FROM posts ORDER BY embedding <=> :queryVector LIMIT 20 WHERE ST_DWithin(...)
    DB-->>BE: Ranked results
    BE-->>FE: SearchResponse with scored posts
    FE->>FE: Animate matching cards to center, fade non-matches
```

---

## 8. UI Component Hierarchy

```mermaid
graph TD
    App["App.tsx"]
    App --> AuthModal["AuthModal"]
    App --> AppShell["AppShell"]

    AppShell --> SearchBar["SearchBar"]
    AppShell --> FilterPanel["FilterPanel"]
    AppShell --> DiscoverySpace["DiscoverySpace (R3F Canvas)"]
    AppShell --> CreatePostBar["CreatePostBar"]
    AppShell --> RadiusSelector["RadiusSelector"]

    DiscoverySpace --> OrbitScene["OrbitScene"]
    OrbitScene --> CameraController["CameraController"]
    OrbitScene --> OrbitalGrid["OrbitalGrid"]
    OrbitScene --> ParticleField["ParticleField"]
    OrbitScene --> PostCard3D["PostCard3D (×N)"]

    PostCard3D --> PostDetailModal["PostDetailModal (on click)"]
    PostDetailModal --> CommentThread["CommentThread"]
    CommentThread --> CommentItem["CommentItem (×N)"]
    CommentThread --> CommentInput["CommentInput"]

    CreatePostBar --> CreatePostModal["CreatePostModal"]
    CreatePostModal --> SimilarPostSuggestion["SimilarPostSuggestion"]

    App --> AdminPage["AdminPage (role=ADMIN)"]
    AdminPage --> AdminDashboard["AdminDashboard"]
    AdminDashboard --> UserManagement["UserManagement"]
    AdminDashboard --> CategoryManagement["CategoryManagement"]
    AdminDashboard --> ReportManagement["ReportManagement"]
    AdminDashboard --> AnalyticsPanel["AnalyticsPanel"]
```

---

## 9. 3D Discovery Space — Technical Design

### Visual Elements (matching reference images)

1. **OrbitalGrid**: Wireframe sphere / topographic contour lines in the background — subtle, animated rotation
2. **ParticleField**: Hundreds of tiny white dots (stars) with gentle drift animation
3. **PostCard3D**: HTML-in-3D cards using `@react-three/drei`'s `Html` component
   - Glassmorphic styling (translucent white border, frosted backdrop)
   - Each card positioned in 3D space based on relevance score
   - Closer/larger = more relevant, farther/smaller = less relevant
4. **CameraController**: Drag to orbit, scroll to zoom, smooth spring-based transitions
5. **Connection Lines**: Dotted lines from cards to center point (orbital effect)

### Card Positioning Algorithm

```typescript
// Cards arranged in a spherical distribution
// Relevance score determines distance from center
function positionCard(post: Post, index: number, total: number): [number, number, number] {
  const relevance = calculateRelevance(post);  // 0..1
  const distance = lerp(MIN_RADIUS, MAX_RADIUS, 1 - relevance);
  const phi = Math.acos(-1 + (2 * index + 1) / total); // latitude
  const theta = Math.sqrt(total * Math.PI) * phi;       // longitude (golden angle)
  return [
    distance * Math.sin(phi) * Math.cos(theta),
    distance * Math.cos(phi),
    distance * Math.sin(phi) * Math.sin(theta),
  ];
}
```

### Search Animation

When a search is performed:
1. Matching posts animate toward center (spring physics via `@react-three/drei` or `react-spring`)
2. Non-matching posts reduce opacity to 0.15 and scale down
3. Camera auto-focuses on the cluster of matching results
4. Transition duration: 800ms with ease-out

---

## 10. Docker Deployment

### Docker Compose Architecture

```yaml
# docker-compose.yml (planned structure)
services:
  postgres:
    image: postgis/postgis:16-3.4
    # + pgvector extension init
  
  backend:
    build: ./orbit-backend
    # Spring Boot on port 8080
    depends_on: postgres

  frontend:
    build: ./orbit-frontend
    # Nginx serving built React app on port 80
    depends_on: backend
```

### Files to Generate

| File | Purpose |
|------|---------|
| `docker-compose.yml` | Orchestrate all services |
| `orbit-backend/Dockerfile` | Multi-stage Java 21 build |
| `orbit-frontend/Dockerfile` | Multi-stage Node build + Nginx |
| `postgres/init.sql` | PostGIS + pgvector extensions |
| `.env.example` | Environment variable template |

---

## Proposed Changes

### Phase 1: Project Scaffolding & Docker

#### [NEW] `docker-compose.yml`
Orchestration for PostgreSQL (PostGIS + pgvector), Spring Boot backend, React frontend.

#### [NEW] `postgres/init.sql`
Initialize PostGIS and pgvector extensions, create schema.

#### [NEW] `.env.example`
Template for all environment variables (DB, Firebase, Gemini API key).

---

### Phase 2: Backend Foundation

#### [NEW] `orbit-backend/pom.xml`
Maven project with Spring Boot 3, Spring Security, Spring Data JPA, Spring WebSocket, Firebase Admin SDK, PostgreSQL/PostGIS drivers, Flyway migrations.

#### [NEW] `orbit-backend/src/main/java/com/orbit/OrbitApplication.java`
Spring Boot main application class.

#### [NEW] `orbit-backend/src/main/resources/application.yml`
Database config, server config, CORS, WebSocket endpoints, Gemini config.

#### [NEW] `orbit-backend/src/main/resources/db/migration/V1__init_schema.sql`
Flyway migration: Full schema with PostGIS geography columns, pgvector columns, indexes, constraints.

#### [NEW] `orbit-backend/src/main/resources/db/migration/V2__seed_categories.sql`
Seed the 12 initial categories.

#### [NEW] Entity classes (7 files)
`User.java`, `Post.java`, `Comment.java`, `Vote.java`, `Category.java`, `Report.java`, `Notification.java`

#### [NEW] DTO classes (12 files)
Request/response DTOs for all API endpoints.

#### [NEW] Enum classes (5 files)
`VoteType`, `TargetType`, `ReportStatus`, `NotificationType`, `UserRole`

#### [NEW] Repository interfaces (7 files)
Spring Data JPA repositories with custom PostGIS spatial queries.

#### [NEW] `orbit-backend/Dockerfile`
Multi-stage build: Maven build → Java 21 slim runtime.

---

### Phase 3: Backend Security & Auth

#### [NEW] `SecurityConfig.java`
Spring Security config with Firebase token filter, CORS, CSRF disabled, stateless session.

#### [NEW] `FirebaseConfig.java`
Firebase Admin SDK initialization from service account.

#### [NEW] `FirebaseAuthFilter.java`
JWT filter that intercepts requests, verifies Firebase ID tokens.

#### [NEW] `FirebaseTokenVerifier.java`
Token verification + user extraction logic.

#### [NEW] `AuthController.java` + `UserService.java`
Auth endpoint, user creation with anonymous alias generation.

---

### Phase 4: Backend Core Services

#### [NEW] `PostController.java` + `PostService.java`
CRUD for posts with geospatial filtering, ranking, expiration.

#### [NEW] `CommentController.java` + `CommentService.java`
Threaded comments, voting, reporting.

#### [NEW] `VoteController.java` + `VoteService.java`
Upvote/downvote logic with deduplication.

#### [NEW] `CategoryController.java` + `CategoryService.java`
Category listing and admin CRUD.

#### [NEW] `SearchController.java` + `SearchService.java`
Semantic search and similar discussion detection endpoints.

#### [NEW] `NotificationController.java` + `NotificationService.java`
Notification CRUD and WebSocket push.

#### [NEW] `ReportController.java`
Report submission endpoint.

#### [NEW] `AdminController.java` + `AdminService.java`
Admin dashboard endpoints: user management, reports, analytics.

#### [NEW] `RankingService.java`
Post ranking formula implementation.

---

### Phase 5: Backend AI & Real-time

#### [NEW] `GeminiConfig.java` + `GeminiService.java`
Gemini API client for embeddings, moderation, similarity.

#### [NEW] `EmbeddingService.java`
Generate and store embeddings on post creation.

#### [NEW] `ModerationService.java`
Content moderation using Gemini.

#### [NEW] `WebSocketConfig.java` + Handlers
STOMP WebSocket config, post update broadcasting, notification push.

#### [NEW] `PostExpirationScheduler.java`
Scheduled job to clean expired posts and send expiry notifications.

#### [NEW] `TrendingCalculatorScheduler.java`
Periodic trending score recalculation.

---

### Phase 6: Frontend Foundation

#### [NEW] Vite + React + TypeScript project
Initialize with `create-vite` (React + TS template).

#### [NEW] `tailwind.config.ts`
Custom Orbit theme: black backgrounds, glassmorphism utilities, custom animations.

#### [NEW] `src/index.css`
Global styles: dark theme, glassmorphic card classes, typography (Inter/Outfit from Google Fonts), animations.

#### [NEW] `src/config/firebase.ts`
Firebase initialization with phone auth provider.

#### [NEW] `src/config/api.ts`
Axios instance with auth interceptor.

#### [NEW] `src/config/queryClient.ts`
React Query client configuration.

#### [NEW] `src/store/useOrbitStore.ts`
Zustand store: user location, selected radius, auth state, search state.

#### [NEW] `src/types/*.ts`
TypeScript interfaces for Post, Comment, User, Search, Admin.

#### [NEW] `src/utils/*.ts`
Utility functions: distance formatting, time ago, alias generation, ranking score.

#### [NEW] UI primitives
`GlassCard.tsx`, `GlowButton.tsx`, `Badge.tsx`, `Modal.tsx`, `Toast.tsx`, `LoadingOrb.tsx`

#### [NEW] `orbit-frontend/Dockerfile`
Multi-stage: Node build → Nginx serve.

---

### Phase 7: Frontend Core UI

#### [NEW] `AppShell.tsx`
Main layout: search bar top, 3D space center, create bar bottom, radius selector.

#### [NEW] `SearchBar.tsx` + `FilterPanel.tsx`
Glassmorphic search with filter dropdown (distance, category, time, sort).

#### [NEW] `CreatePostBar.tsx` + `CreatePostModal.tsx`
"What's happening nearby?" bar → full creation modal with category, radius, expiry, boost.

#### [NEW] `RadiusSelector.tsx`
Bottom radius pills: 500m, 1km, 3km, 5km with active state.

#### [NEW] `AuthModal.tsx` + `PhoneInput.tsx` + `OTPVerification.tsx`
Phone auth flow with glassmorphic modal, animated OTP input.

#### [NEW] `PostDetailModal.tsx`
Post detail view with comment thread, voting, reporting.

#### [NEW] `CommentThread.tsx` + `CommentItem.tsx` + `CommentInput.tsx`
Threaded comments with depth indentation, voting, anonymous aliases.

#### [NEW] `SimilarPostSuggestion.tsx`
"Similar discussions found" panel during post creation.

---

### Phase 8: Frontend 3D Space

#### [NEW] `DiscoverySpace.tsx`
React Three Fiber `<Canvas>` wrapper with proper sizing and event handling.

#### [NEW] `OrbitScene.tsx`
Scene setup: ambient light, camera position, fog, post-processing effects.

#### [NEW] `PostCard3D.tsx`
3D-positioned HTML cards using `@react-three/drei Html` component. Glassmorphic styling, distance-based scaling, hover animations.

#### [NEW] `OrbitalGrid.tsx`
Wireframe sphere or topographic contour grid as background visual. Subtle rotation animation.

#### [NEW] `ParticleField.tsx`
Instanced particle system for ambient star/dot field.

#### [NEW] `CameraController.tsx`
Drag to orbit, scroll to zoom, spring physics, auto-focus on search results.

#### [NEW] Admin pages
`AdminDashboard.tsx`, `UserManagement.tsx`, `CategoryManagement.tsx`, `ReportManagement.tsx`, `AnalyticsPanel.tsx`

#### [NEW] Hook implementations
`useGeolocation.ts`, `usePosts.ts`, `useSearch.ts`, `useAuth.ts`, `useWebSocket.ts`, `useVote.ts`

#### [NEW] Service layer
`postService.ts`, `commentService.ts`, `searchService.ts`, `authService.ts`, `voteService.ts`, `adminService.ts`

---

## Verification Plan

### Automated Tests

```bash
# Backend: Run Spring Boot tests
cd orbit-backend && ./mvnw test

# Frontend: TypeScript compilation check
cd orbit-frontend && npx tsc --noEmit

# Docker: Full stack smoke test
docker compose up --build -d
# Verify all services healthy
docker compose ps
```

### Manual Verification

1. **Docker Compose Up** — all 3 services start without errors
2. **Database** — PostGIS and pgvector extensions active, schema created, categories seeded
3. **Backend** — API endpoints respond (test with curl/Postman)
4. **Frontend** — Vite dev server starts, 3D space renders, cards float
5. **Auth Flow** — Firebase phone OTP works end-to-end
6. **Spatial Query** — Posts filtered by radius correctly
7. **Search** — Semantic search returns relevant results
8. **Real-time** — WebSocket delivers live post updates

---

## MVP Roadmap

| Phase | Duration | Deliverables |
|-------|----------|-------------|
| 1. Scaffolding | Day 1 | Docker Compose, PostgreSQL init, project structure |
| 2. Backend Foundation | Day 1-2 | Entities, DTOs, repositories, migrations |
| 3. Security & Auth | Day 2 | Firebase auth filter, user creation, alias gen |
| 4. Core Services | Day 2-3 | Posts, comments, votes, categories, ranking |
| 5. AI & Real-time | Day 3 | Gemini integration, WebSocket, schedulers |
| 6. Frontend Foundation | Day 3-4 | Vite setup, design system, auth UI, state management |
| 7. Frontend Core UI | Day 4-5 | All modals, forms, comment threads, search |
| 8. 3D Space | Day 5-6 | R3F scene, floating cards, animations, search effects |

> [!TIP]
> The implementation is ordered so each phase builds on the previous one. The backend is built first so the frontend has real APIs to consume. The 3D space is last because it depends on all other pieces being in place.
