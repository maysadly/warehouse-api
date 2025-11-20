<h1 align="center">Warehouse API</h1>

REST API для учёта контейнеров и зон хранения. Проект покрывает обязательные требования тестового задания и включает бонусы: WebSocket-уведомления, Swagger-документацию и docker-compose окружение с PostgreSQL.

## 🚀 Стек

- **NestJS 11** (Express) + классовая валидация
- **Prisma ORM** + PostgreSQL
- **Swagger** (`/docs`) для описания контрактов
- **Socket.IO/WebSockets** — событие `container.updated`
- **Docker Compose** для быстрой локальной проверки

## 📂 Архитектура

Каждый бизнес-домен (containers/zones) организован по схеме `controller → service → repository`. Репозитории изолированы в `DatabaseModule`, чтобы их можно было переиспользовать транзакционно. Все операции изменяющие контейнеры проходят через транзакции Prisma, поэтому корректно учитывают лимиты вместимости.

## ⚙️ Подготовка окружения

1. Скопируйте пример настроек и обновите при необходимости:

```bash
cp .env.example .env
# отредактируйте DATABASE_URL, если порт/пароль PostgreSQL отличаются
```

2. Установите зависимости и сгенерируйте Prisma Client:

```bash
npm install
npx prisma generate
```

3. Примените первую миграцию (создаёт таблицы и enum). Для локальной базы достаточно однажды выполнить:

```bash
npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script | psql $DATABASE_URL
```

> 📌 В репозитории уже лежит готовый SQL в `prisma/migrations/0001_init/migration.sql` — его можно выполнить напрямую через любой клиент.

## ▶️ Запуск приложения

### Локально

```bash
# dev-режим с hot-reload
npm run start:dev

# production-сборка + запуск
npm run build
npm run start:prod
```

API доступно на `http://localhost:3000`, Swagger UI — `http://localhost:3000/docs`.

### Через Docker Compose

```bash
docker compose up --build
```

- Сервис `db` — PostgreSQL 16 с сохранением данных в volume `db-data`
- Сервис `api` — собранный NestJS, автоматически подключается к базе по сети `docker-compose`

## 📚 Основные эндпоинты

| Метод | Путь | Описание |
|-------|------|----------|
| GET | `/containers` | список контейнеров (с привязанной зоной)
| POST | `/containers` | создание контейнера, при указании `zoneId` автоматически увеличивает `current_load`
| PATCH | `/containers/:id` | смена статуса; при `DEPARTED` — уменьшает загрузку и освобождает зону
| GET | `/zones` | список зон с текущим наполнением
| POST | `/zones` | создание зоны хранения
| POST | `/zones/:id/assign` | размещение контейнера в зоне с проверкой capacity

Все схемы и примеры доступны в Swagger. Валидаторы возвращают структурированные 400 ошибки; отдельное сообщение `Zone Overloaded` приходит, если вместимость превышена.

## 🔔 WebSocket события

Шлюз `ws://localhost:3000/ws/containers` (Socket.IO namespace). На каждое создание/обновление контейнера рассылается событие `container.updated` с полной моделью контейнера и зоны:

```json
{
  "event": "container.updated",
  "data": {
    "id": "uuid",
    "number": "CNT-0001",
    "status": "STORED",
    "zone": { "id": "uuid", "currentLoad": 4, ... }
  }
}
```

## 🧱 Структура БД (Prisma)

- `Zone`: `name`, `capacity`, `currentLoad`, `type`
- `Container`: `number`, `type`, `status`, `arrivalTime`, `zoneId`
- Enum `ContainerStatus`: `CREATED`, `STORED`, `DEPARTED`

Текст миграции: `prisma/migrations/0001_init/migration.sql`.

## ✅ Проверка качества

```bash
# линт/типизация
npm run build

# e2e можно добавить позднее при необходимости
```

## 📄 Дополнительно

- `.env.example` — базовые переменные окружения
- `docker-compose.yml` — быстрый запуск API + PostgreSQL
- Swagger UI — `http://localhost:3000/docs`

Если нужно быстро проверить сценарии, можно импортировать endpoints из Swagger или прикрепить их в Postman (Swagger UI позволяет выгрузить OpenAPI JSON).
# warehouse-api
