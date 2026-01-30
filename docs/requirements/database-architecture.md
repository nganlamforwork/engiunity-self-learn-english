# Database Architecture

## Overview

The Engiunity backend uses a **dual-database architecture** to balance relational integrity with flexible schema requirements across different features.

## Database Strategy

### PostgreSQL (Relational Database)

**Purpose**: Strict relational data requiring ACID compliance and strong consistency

**Responsibilities**:
- User accounts and authentication
- Admin accounts and role-based access control
- User profiles (name, email, preferences, metadata)
- Any data requiring foreign key constraints and transactional integrity
- Reference IDs to MongoDB documents for cross-database relationships

**Schema Characteristics**:
- Strongly typed, predefined schemas
- Foreign key constraints enforced
- ACID transactions guaranteed
- Migrations required for schema changes

**Example Tables**:
```sql
-- Users table
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    mongo_config_id VARCHAR(255),  -- Reference to MongoDB AI config
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admin table
CREATE TABLE admins (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id),
    permissions JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

### MongoDB (Document Database)

**Purpose**: Flexible schema for evolving features with high write throughput

**Responsibilities**:
- AI configuration (API keys, model settings, retry modes, limits)
- AI usage history and tracking (high-volume writes)
- AI alerts and notifications
- English learning features:
  - Speaking exercises and recordings
  - Writing submissions and evaluations
  - Vocabulary progress tracking
  - Practice session history
- Any feature with frequently changing schemas
- Features requiring flexible, nested data structures

**Schema Characteristics**:
- Flexible, JSON-like documents
- Schema can evolve without migrations
- Optimized for high write throughput
- Excellent for hierarchical/nested data

**Example Collections**:
```javascript
// ai_config collection
{
  "_id": ObjectId,
  "userId": "postgres_user_id_123",  // Reference to PostgreSQL user
  "provider": "google_gemini",
  "apiKeys": [
    {
      "id": "key_abc123",
      "encryptedKey": "...",
      "label": "Primary",
      "priority": 1,
      "isValid": true,
      "lastValidated": 1738281000000
    }
  ],
  "modelSelectionMode": "flexible",
  "retryMode": "first_only",
  "usageLimits": {
    "enabled": true,
    "daily": {
      "enabled": true,
      "tokenLimit": 50000,
      "alertThresholds": [80, 90, 100]
    }
  },
  "createdAt": 1738281000000,
  "updatedAt": 1738281000000
}

// ai_usage_history collection
{
  "_id": ObjectId,
  "userId": "postgres_user_id_123",
  "keyId": "key_abc123",
  "provider": "google_gemini",
  "model": "gemini-1.5-flash-002",
  "feature": "VOCAB_GENERATION",
  "inputTokens": 800,
  "outputTokens": 400,
  "totalTokens": 1200,
  "cost": 0.09,
  "status": "success",
  "timestamp": 1738281000000
}

// speaking_exercises collection
{
  "_id": ObjectId,
  "userId": "postgres_user_id_123",
  "exerciseType": "pronunciation",
  "recordingUrl": "s3://bucket/recordings/...",
  "transcription": "...",
  "score": 85,
  "feedback": { /* nested AI feedback */ },
  "createdAt": 1738281000000
}
```

---

## Cross-Database Relationships

### Linking PostgreSQL and MongoDB

**Pattern**: Store MongoDB document ID in PostgreSQL for reference

```sql
-- PostgreSQL user table
users (
    id: BIGINT PRIMARY KEY,
    email: VARCHAR,
    mongo_config_id: VARCHAR  -- Points to MongoDB ai_config._id
)
```

```javascript
// MongoDB ai_config document
{
  "_id": ObjectId("..."),
  "userId": "123",  // PostgreSQL user.id as string
  // ... rest of config
}
```

**Querying**:
1. Fetch user from PostgreSQL by email/id
2. Use `user.id` to query MongoDB for AI config, usage history, etc.

**Consistency Considerations**:
- No foreign key enforcement across databases
- Application layer ensures referential integrity
- Deletion workflows must handle both databases

---

## Design Rationale

### Why Dual Database?

**PostgreSQL Strengths**:
- Strong ACID guarantees for user accounts
- Relational queries with JOINs for admin features
- Mature ecosystem for authentication/authorization
- Data integrity via constraints

**MongoDB Strengths**:
- Flexible schema for rapidly evolving features (AI config, learning exercises)
- High write throughput for usage tracking (millions of requests)
- Natural fit for hierarchical data (nested feedback, progress tracking)
- No downtime for schema changes

**Best of Both Worlds**:
- Critical data (users, auth) gets relational integrity
- Feature data (AI, learning) gets flexibility and performance
- Clear separation of concerns

### When to Use Each Database

**Use PostgreSQL when**:
- [ ] Data requires strict schema and foreign key constraints
- [ ] ACID transactions are critical
- [ ] Relational queries with JOINs are needed
- [ ] Schema is stable and well-defined

**Use MongoDB when**:
- [ ] Schema evolves frequently
- [ ] High write throughput is required
- [ ] Data is hierarchical or nested
- [ ] Flexibility is more important than strict consistency

---

## Performance Considerations

### PostgreSQL Optimization
- Index on frequently queried columns (email, user_id)
- Use connection pooling
- Regular VACUUM and ANALYZE
- Optimize JOIN queries

### MongoDB Optimization
- Index on userId + timestamp for usage queries
- Use TTL indexes for automatic cleanup (e.g., 90-day retention)
- Aggregate queries for analytics
- Shard by userId for horizontal scaling (future)

**Indexes**:
```javascript
// MongoDB indexes
db.ai_config.createIndex({ userId: 1 }, { unique: true });
db.ai_usage_history.createIndex({ userId: 1, timestamp: -1 });
db.ai_usage_history.createIndex({ userId: 1, feature: 1, timestamp: -1 });

// TTL index for automatic cleanup
db.ai_usage_history.createIndex(
  { createdAt: 1 },
  { expireAfterSeconds: 7776000 }  // 90 days
);
```

---

## Migration Strategy

### Adding New Features

**PostgreSQL**:
1. Create migration file
2. Write up/down SQL
3. Test on staging
4. Run migration on production
5. Schema change is permanent

**MongoDB**:
1. Update application code
2. New documents use new schema
3. Old documents remain valid
4. Optional: Background job to migrate old docs
5. No downtime required

### Data Cleanup

**PostgreSQL**: Use DELETE with transactions
**MongoDB**: Use TTL indexes or scheduled cleanup jobs

---

## Security

### Connection Security
- Both databases use TLS/SSL for connections
- Credentials stored in environment variables
- Separate read/write connection pools

### Data Encryption
- PostgreSQL: Encryption at rest via disk encryption
- MongoDB: Encryption at rest enabled
- Sensitive data (API keys): AES-256 encryption before storage

### Access Control
- PostgreSQL: Role-based access via SQL users
- MongoDB: Database users with specific collection permissions
- Application uses least-privilege principle

---

## Backup and Recovery

### PostgreSQL
- Daily automated backups
- Point-in-time recovery (PITR) enabled
- Transaction logs retained for 7 days

### MongoDB
- Daily snapshots of entire database
- Oplog for point-in-time recovery
- Replica set for high availability

---

## Related Documentation

- [AI Integration](./ai-integration/README.md) - Uses MongoDB for AI config and usage tracking
- [API Authentication](./authentication.md) - Uses PostgreSQL for user accounts
- [Deployment Guide](../deployment/README.md) - Database setup and configuration

---

## Summary

The dual-database architecture provides:
- **Reliability**: PostgreSQL ACID guarantees for critical user data
- **Flexibility**: MongoDB schema evolution for rapidly changing features
- **Performance**: MongoDB high-write throughput for usage tracking
- **Scalability**: Each database optimized for its workload
- **Maintainability**: Clear separation between stable and evolving schemas
