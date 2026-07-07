# PhonoKids 后端 API 设计

> Fastify + TypeScript + Prisma + SQLite

## 基础信息

- **Base URL**: `http://localhost:3000/api`
- **Content-Type**: `application/json`
- **Auth**: `Authorization: Bearer <jwt_token>`（除 `/auth/*` 外全部需要）

---

## API 总览

| Method | Path                          | Auth | 说明           |
| ------ | ----------------------------- | ---- | -------------- |
| POST   | `/api/auth/register`          | ✗    | 用户注册       |
| POST   | `/api/auth/login`             | ✗    | 用户登录       |
| GET    | `/api/phonemes`               | ✓    | 音标列表       |
| GET    | `/api/phonemes/:id`           | ✓    | 音标详情       |
| GET    | `/api/words`                  | ✓    | 单词列表       |
| GET    | `/api/words/:id`              | ✓    | 单词详情       |
| GET    | `/api/progress`               | ✓    | 学习进度总览   |
| GET    | `/api/progress/:phonemeId`    | ✓    | 某音标进度     |
| PUT    | `/api/progress/:phonemeId`    | ✓    | 更新学习进度   |
| POST   | `/api/practice/generate`      | ✓    | 生成练习题     |
| POST   | `/api/practice/submit`        | ✓    | 提交练习结果   |
| GET    | `/api/stats`                  | ✓    | Dashboard 统计 |

---

## 详细接口

### 1. 认证

#### POST /api/auth/register

```json
// Request
{ "nickname": "小明", "password": "123456" }

// Response 201
{
  "user": { "id": 1, "nickname": "小明", "avatar": null },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### POST /api/auth/login

```json
// Request
{ "nickname": "小明", "password": "123456" }

// Response 200
{
  "user": { "id": 1, "nickname": "小明", "avatar": null },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### 2. 音标

#### GET /api/phonemes

```json
// Query: ?type=vowel&subtype=short
// Response 200
{
  "phonemes": [
    {
      "id": 1,
      "symbol": "/iː/",
      "type": "vowel",
      "subtype": "long",
      "description": "长元音 [i]",
      "difficulty": 1,
      "audioUrl": "/assets/audio/iː.mp3",
      "mouthShapes": [
        {
          "imageUrl": "/assets/images/mouth/iː.svg",
          "description": "嘴角向两侧展开，舌前部抬高"
        }
      ],
      "progress": { "status": "completed", "mastery": 95 }
    },
    // ...
  ]
}
```

#### GET /api/phonemes/:id

```json
// Response 200
{
  "phoneme": {
    "id": 1,
    "symbol": "/iː/",
    "type": "vowel",
    "subtype": "long",
    "description": "长元音 [i]",
    "difficulty": 1,
    "pronunciationTips": [
      "嘴角向两侧展开",
      "舌前部抬高靠近上颚",
      "声音拉长，肌肉紧张"
    ],
    "audioUrl": "/assets/audio/iː.mp3",
    "mouthShapes": [
      {
        "imageUrl": "/assets/images/mouth/iː_front.svg",
        "videoUrl": null,
        "description": "正面：嘴角展开"
      },
      {
        "imageUrl": "/assets/images/mouth/iː_side.svg",
        "videoUrl": null,
        "description": "侧面：舌位高"
      }
    ],
    "words": [
      { "id": 1, "word": "see", "meaning": "看", "image": "👁️" },
      { "id": 2, "word": "green", "meaning": "绿色", "image": "🟢" }
    ],
    "progress": { "status": "completed", "mastery": 95 }
  }
}
```

### 3. 单词

#### GET /api/words

```json
// Query: ?phonemeId=1
// Response 200
{
  "words": [
    {
      "id": 1,
      "word": "see",
      "meaning": "看",
      "image": "👁️",
      "audioUrl": "/assets/audio/words/see.mp3",
      "phonemes": [
        { "id": 40, "symbol": "/s/", "position": 0 },
        { "id": 1,  "symbol": "/iː/", "position": 1 }
      ]
    }
  ]
}
```

#### GET /api/words/:id

```json
// Response 200
{
  "word": {
    "id": 1,
    "word": "see",
    "meaning": "看",
    "image": "👁️",
    "audioUrl": "/assets/audio/words/see.mp3",
    "phonemeBreakdown": [
      { "letter": "s", "phoneme": "/s/", "phonemeId": 40, "audioUrl": "/assets/audio/s.mp3" },
      { "letter": "ee", "phoneme": "/iː/", "phonemeId": 1, "audioUrl": "/assets/audio/iː.mp3" }
    ],
    "minimalPairs": [
      {
        "word": "sit",
        "meaning": "坐",
        "phoneme": "/ɪ/",
        "audioUrl": "/assets/audio/words/sit.mp3"
      }
    ]
  }
}
```

### 4. 学习进度

#### GET /api/progress

```json
// Response 200
{
  "progress": [
    { "phonemeId": 1, "symbol": "/iː/", "status": "completed", "mastery": 95, "updatedAt": "..." },
    { "phonemeId": 2, "symbol": "/ɪ/", "status": "learning", "mastery": 50, "updatedAt": "..." }
  ],
  "summary": {
    "total": 44,
    "completed": 28,
    "learning": 10,
    "notStarted": 6
  }
}
```

#### PUT /api/progress/:phonemeId

```json
// Request
{ "status": "completed", "mastery": 95 }

// Response 200
{ "phonemeId": 1, "status": "completed", "mastery": 95 }
```

### 5. 练习

#### POST /api/practice/generate

```json
// Request
{ "type": "listen", "count": 10, "phonemeIds": [1, 2, 3] }

// Response 200
{
  "questions": [
    {
      "id": "q1",
      "type": "listen",
      "prompt": { "audioUrl": "/assets/audio/iː.mp3" },
      "options": [
        { "id": "a1", "symbol": "/iː/" },
        { "id": "a2", "symbol": "/ɪ/" },
        { "id": "a3", "symbol": "/e/" }
      ],
      "correctId": "a1"
    }
  ]
}
```

#### POST /api/practice/submit

```json
// Request
{
  "type": "listen",
  "answers": [
    { "questionId": "q1", "selectedId": "a1", "correct": true, "timeMs": 2300 },
    { "questionId": "q2", "selectedId": "b3", "correct": false, "timeMs": 4500 }
  ]
}

// Response 200
{
  "score": 85,
  "total": 10,
  "correct": 8,
  "timeMs": 32000,
  "mistakes": [
    { "questionId": "q2", "phonemeId": 4, "yourAnswer": "/e/", "correctAnswer": "/æ/" }
  ]
}
```

### 6. 统计

#### GET /api/stats

```json
// Response 200
{
  "today": {
    "phonemesLearned": 3,
    "practiceCount": 12,
    "streak": 51
  },
  "progress": {
    "vowel": { "completed": 12, "total": 20, "percent": 60 },
    "consonant": { "completed": 16, "total": 24, "percent": 67 },
    "overall": { "completed": 28, "total": 44, "percent": 64 }
  },
  "recentMistakes": [
    { "phonemeId": 4, "symbol": "/æ/", "count": 5, "lastError": "2026-07-06" }
  ],
  "weekActivity": [
    { "date": "2026-07-01", "minutes": 25, "practices": 8 },
    { "date": "2026-07-02", "minutes": 30, "practices": 10 }
  ]
}
```

---

## 错误响应

```json
// 400 Bad Request
{ "error": { "code": "VALIDATION_ERROR", "message": "nickname is required" } }

// 401 Unauthorized
{ "error": { "code": "UNAUTHORIZED", "message": "Invalid or expired token" } }

// 404 Not Found
{ "error": { "code": "NOT_FOUND", "message": "Phoneme not found" } }

// 500 Internal Server Error
{ "error": { "code": "INTERNAL_ERROR", "message": "Something went wrong" } }
```

---

## 静态资源路由

| Path                              | 内容           |
| --------------------------------- | -------------- |
| `/assets/audio/{symbol}.mp3`      | 音标发音音频    |
| `/assets/audio/words/{word}.mp3`  | 单词发音音频    |
| `/assets/images/mouth/{id}.svg`   | 口型示意图      |
| `/assets/images/words/{id}.png`   | 单词配图       |

通过 `express.static('assets')` 直接托管。
