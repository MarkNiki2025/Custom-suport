# Mini Support Desk

Full-stack застосунок служби підтримки. **Customer** створює звернення й листується в ньому, **Support** відповідає та змінює статус звернення.

| Frontend | Next.js 16 (App Router), TypeScript, Tailwind CSS 4, shadcn/ui, TanStack Query, TanStack Form, Zod |
| Backend | NestJS 12, TypeScript, Prisma 7, PostgreSQL 17, class-validator, Swagger |
| Авторизація | JWT access token + refresh token в HttpOnly cookie |
| Тести | Vitest (backend і frontend), Testing Library |

---

## Швидкий старт

**Потрібно:** Node.js 22+, npm, Docker.

### 1. База даних

```bash
docker compose up -d        # PostgreSQL на localhost:5400
```

### 2. Backend → http://localhost:4000

```bash
cd backend
cp .env.example .env.development   # встав свій JWT_SECRET: openssl rand -hex 32
npm install
npx prisma migrate deploy   # створює таблиці
npx prisma generate         # генерує Prisma Client
npx prisma db seed          # створює Support-користувача
npm run start:dev
```

Swagger: **http://localhost:4000/docs**

### 3. Frontend → http://localhost:3000

```bash
cd frontend
npm install
npm run dev
```

За замовчуванням фронтенд звертається до бекенду на `http://localhost:4000`. Іншу адресу можна задати в `frontend/.env.development` (шаблон у `frontend/.env.example`).

---

## Тестові акаунти

| Роль | Email | Пароль | Як з'являється |
|---|---|---|---|
| Support | `support@example.com` | `support123` | `npx prisma db seed` (значення з `backend/.env.development`, змінні `SUPPORT_*`) |
| Customer | будь-який | від 8 символів | реєстрація на `/register` |

Реєстрація завжди створює Customer. Support додається тільки через seed.

---

## Функціонал

**Customer**
- реєстрація, вхід, вихід;
- створення звернення: назва, опис, категорія (Technical, Billing, Other) з валідацією;
- список **лише власних** звернень, пошук за назвою, фільтр за статусом;
- сторінка звернення з перепискою.

**Support**
- бачить **усі** звернення з автором, пошуком і фільтром;
- відповідає в переписці;
- змінює статус: Open → In Progress → Resolved → Closed;
- у закрите звернення писати не можна.

**Загальне**
- захищені маршрути: гостя перенаправляє на `/login`, залогіненого з `/login` на `/tickets`;
- стани завантаження, помилки й порожнього списку;
- список звернень (для Support), переписка й статус звернення оновлюються автоматично кожні 5 секунд.

---

## API

| Метод і шлях | Доступ |
|---|---|
| `POST /auth/register`, `POST /auth/login` | Усі |
| `POST /auth/refresh` | Власник refresh token (cookie) |
| `POST /auth/logout`, `GET /auth/me` | Авторизовані |
| `POST /tickets` | Customer |
| `GET /tickets?status=&search=` | Customer: свої, Support: усі |
| `GET /tickets/:id` | Автор або Support |
| `PATCH /tickets/:id/status` | Support |
| `GET`, `POST /tickets/:id/messages` | Автор або Support |

Повний опис з прикладами тіл запитів доступний у Swagger (`/docs`). Щоб перевіряти захищені ендпоінти, спочатку виконай `POST /auth/login`: браузер збереже cookie й надсилатиме його в наступних запитах.

**Права доступу перевіряються на бекенді:** `AuthGuard` (є валідний токен), `RolesGuard` + `@Roles()` (роль) і перевірка власника в `TicketsService.findOne`. Чуже звернення повертає **404**, а не 403, щоб не розкривати, що таке звернення існує.

---

## Авторизація

| Токен | Що це | Термін | Cookie |
|---|---|---|---|
| access token | JWT (HS256), перевіряється на кожному запиті | 15 хв | `access_token`, `HttpOnly`, `path=/` |
| refresh token | випадковий рядок; у БД зберігається лише SHA-256 хеш | 7 днів | `refresh_token`, `HttpOnly`, `path=/auth` |

- `POST /auth/refresh` видає нову пару токенів, а старий refresh token відкликається (**ротація**).
- Повторне використання вже відкликаного refresh token вважається крадіжкою: закриваються **всі** сесії користувача.
- `logout` відкликає refresh token у БД, тож сесія завершується одразу.
- Frontend (`shared/api/http.ts`) при 401 сам викликає `/auth/refresh` і повторює запит. Паралельні 401 чекають один спільний refresh.
- Паролі хешуються через bcrypt. Cookie мають `SameSite=Lax`, а в production ще й `Secure`.

---

## Структура

```
.
├── docker-compose.yml        PostgreSQL
├── backend/                  NestJS
│   ├── prisma/               schema.prisma, migrations/, seed.ts
│   └── src/
│       ├── auth/             controller, dto/, services/, guards/, decorators/
│       ├── tickets/          controller, dto/, services/
│       ├── messages/         controller, dto/, services/
│       ├── prisma/           PrismaService (global module)
│       └── common/           спільні утиліти (transforms, author select)
└── frontend/                 Next.js
    ├── app/                  тільки маршрути (тонкі page/layout файли)
    └── src/
        ├── app/              провайдери, глобальні стилі
        ├── pages/            сторінки; компоненти й константи, потрібні лише одній сторінці
        ├── widgets/          великі блоки (header, ticket-chat)
        ├── features/         дії користувача: хуки мутацій (auth, create-ticket, ...)
        ├── entities/         ticket, message, user: типи, Zod-схеми, API-запити, query-хуки
        ├── components/       глобальні компоненти (shadcn/ui в ui/, PageLoader, RequireAuth, ...)
        ├── constants/        маршрути, інтервал опитування
        └── shared/           http-клієнт, утиліти
```

Frontend побудований за ідеями **Feature-Sliced Design**: шар імпортує лише з шарів нижче, слайс відкриває назовні тільки свій `index.ts`. Компоненти, які використовуються в одному місці, лежать поруч із ним, а глобальні — в `src/components`.

---

## Змінні оточення

Env-файли розділені за середовищами: **`.env.development`** (`npm run dev` / `start:dev`, а також Prisma й seed) і **`.env.production`** (`npm run build`/`start` на фронтенді, `start:prod` на бекенді). У git потрапляє лише шаблон `.env.example`.

**Backend** (`backend/.env.development`, `backend/.env.production`)

| Змінна | Призначення |
|---|---|
| `DATABASE_URL` | підключення до PostgreSQL (`localhost:5400` з docker-compose) |
| `JWT_SECRET` | секрет для підпису access token |
| `FRONTEND_URL` | адреса фронтенду для CORS (`http://localhost:3000`) |
| `PORT` | порт бекенду (за замовчуванням 4000) |
| `SUPPORT_EMAIL`, `SUPPORT_PASSWORD`, `SUPPORT_NAME` | Support-користувач для seed |

**Frontend** (`frontend/.env.development`, `frontend/.env.production`): `NEXT_PUBLIC_API_URL` — адреса бекенду. Якщо файлу немає, використовується `http://localhost:4000`.

Prisma-команди за замовчуванням беруть `.env.development`. Для production: `NODE_ENV=production npx prisma migrate deploy`.

---

## Тести

```bash
cd backend && npm test      # права доступу: guards, власник звернення, закриті звернення, refresh token
cd frontend && npm test     # http-клієнт (refresh і повтор запиту), Zod-схеми, таблиця звернень
```

Тести бекенду не потребують бази даних: Prisma замінена моками.

---

## Рішення

- **Одна сторінка `/tickets` для обох ролей** замість окремого `/dashboard` для Support. Дані ті самі, різниться лише вибірка, і її робить бекенд (Customer отримує свої звернення, Support усі). Для Support додатково показується колонка «Автор» і вмикається автооновлення.
- **Polling кожні 5 секунд** замість WebSocket: у вимогах WebSocket не потрібен, а TanStack Query зупиняє запити в неактивній вкладці.
- **Валідація:** на бекенді DTO з class-validator і глобальний `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`), на фронтенді Zod-схеми з тими самими обмеженнями.
- **404 замість 403** для чужого звернення.

---

## Що не встиг / можна покращити

- пагінація списку звернень;
- e2e-тести з реальною базою даних (зараз є unit-тести прав доступу);
- Docker Compose для всього застосунку (зараз у ньому тільки PostgreSQL);
- очищення відкликаних refresh token за розкладом (зараз прострочені видаляються під час наступного refresh користувача);
- синхронізація фільтрів списку з URL (`?status=&search=`).
