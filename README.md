# Neuro Tracker

A personal learning tracker for neuroscience students to log study sessions, notes, quizzes, and research. Built with Node.js, Express, and PostgreSQL.

## Features

- **Topics**: Create and organize neuroscience topics (e.g., Hippocampus, Action Potentials)
- **Entries**: Log dated entries of different types: notes, study sessions, quizzes, papers, lectures
- **Images**: Attach PNG, JPEG, GIF, or WebP images (up to 10 MB) to entries or store independently
- **Progress Tracking**: View total study time, entry count, day streak, and 14-day activity chart
- **Confidence Rating**: Track your confidence level (1-5) for each entry
- **Source Links**: Optionally attach links to papers, lectures, or other resources

## Quick Start

### Prerequisites

- Node.js 18+
- Docker and Docker Compose
- PostgreSQL 16 (via Docker or local)

### Installation

```bash
# Clone or download the project
cd neuro-tracker

# Start Postgres database
docker compose up -d

# Install dependencies
npm install

# Start the server
npm start
```

The app will be available at `http://localhost:3000`

### Database

The schema is automatically applied on server startup. The database can be backed up and restored with standard PostgreSQL tools:

```bash
# Backup
docker exec neuro-tracker-db pg_dump -U neuro_user neuro_tracker > backup.sql

# Restore
docker exec -i neuro-tracker-db psql -U neuro_user neuro_tracker < backup.sql
```

## API Reference

### Topics

- `GET /api/topics` - List all topics with stats
- `POST /api/topics` - Create a new topic
  - Body: `{ "name": "string" }`
- `DELETE /api/topics/:id` - Delete a topic (cascades to entries and images)

### Entries

- `GET /api/entries/:topicId` - List entries for a topic
- `POST /api/entries` - Create an entry
  - Body: `{ "topic_id": int, "type": "note|study session|quiz|paper|lecture", "date": "YYYY-MM-DD", "minutes": int, "confidence": 1-5, "body": "string", "source_link": "url?" }`
- `PUT /api/entries/:id` - Update an entry
- `DELETE /api/entries/:id` - Delete an entry (images are kept with entry_id cleared)

### Images

- `POST /api/images` - Upload an image
  - FormData: `file` (multipart), `entry_id` (optional)
- `GET /api/images/:id` - Download an image by ID
- `GET /api/images/entry/:entryId` - List images for an entry
- `DELETE /api/images/:id` - Delete an image

### Progress

- `GET /api/progress` - Get stats and 14-day chart
  - Returns: `{ total_minutes, entry_count, streak, chart_data }`

## Schema

### topics

| Column | Type | Constraints |
|--------|------|-------------|
| id | SERIAL | PRIMARY KEY |
| name | TEXT | NOT NULL, UNIQUE |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

### entries

| Column | Type | Constraints |
|--------|------|-------------|
| id | SERIAL | PRIMARY KEY |
| topic_id | INTEGER | NOT NULL, FK→topics(id) ON DELETE CASCADE |
| type | VARCHAR(50) | CHECK (note, study session, quiz, paper, lecture) |
| date | DATE | NOT NULL, DEFAULT CURRENT_DATE |
| minutes | INTEGER | NOT NULL, > 0 |
| confidence | INTEGER | NOT NULL, 1-5 |
| body | TEXT | NOT NULL |
| source_link | TEXT | NULLABLE |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

### images

| Column | Type | Constraints |
|--------|------|-------------|
| id | SERIAL | PRIMARY KEY |
| entry_id | INTEGER | NULLABLE, FK→entries(id) ON DELETE SET NULL |
| filename | TEXT | NOT NULL |
| mime_type | TEXT | NOT NULL |
| data | BYTEA | NOT NULL (up to 10 MB) |
| uploaded_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

## Sample Queries

### Total study time per topic

```sql
SELECT t.name, SUM(e.minutes) as total_minutes
FROM topics t
LEFT JOIN entries e ON t.id = e.topic_id
GROUP BY t.id, t.name
ORDER BY total_minutes DESC;
```

### Recent entries with confidence >= 4

```sql
SELECT e.id, t.name, e.type, e.date, e.minutes, e.confidence, e.body
FROM entries e
JOIN topics t ON e.topic_id = t.id
WHERE e.confidence >= 4
ORDER BY e.date DESC
LIMIT 20;
```

### Most studied topic

```sql
SELECT t.name, COUNT(e.id) as entry_count, SUM(e.minutes) as total_minutes
FROM topics t
LEFT JOIN entries e ON t.id = e.topic_id
GROUP BY t.id, t.name
ORDER BY entry_count DESC
LIMIT 1;
```

### Image usage

```sql
SELECT COUNT(*) as total_images, 
       COUNT(CASE WHEN entry_id IS NOT NULL THEN 1 END) as attached_to_entries,
       SUM(octet_length(data)) as total_size_bytes
FROM images;
```

## Design Choices

- **Database Storage**: Images stored as `BYTEA` in PostgreSQL for unified backups and simpler deployment
- **Cascade Behavior**: Deleting a topic cascades to entries, but images attached to deleted entries are retained with `entry_id` set to NULL
- **No Auth**: This tracker is designed for personal, local use. Do not expose port 3000 to untrusted networks without adding authentication
- **Vanilla Frontend**: No framework or build step; plain HTML, CSS, and JavaScript for simplicity

## Future Enhancements

- Spaced-repetition review scheduling
- Tags and search across entries
- Export to Markdown or PDF
- Dark mode
- User authentication and multi-user support
- Mobile app

## License

MIT
