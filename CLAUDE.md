# tempo-api

Бекенд застосунку «Темп»: запис на групові заняття й абонементи. TypeScript 5.6, Node 22, Fastify 5, Drizzle ORM і PostgreSQL, Vitest, pnpm.

- src/bookings — записи на заняття: routes.ts (HTTP), cancel.ts, service.ts (доступ до даних)
- src/db — схема Drizzle і клієнт

## Перевірка змін
pnpm lint && pnpm typecheck && pnpm test

## Конвенції
- Гілку називаємо за ключем тікета: feature/TEMPO-123-short-name.
- Кожна умова тікета має тест у *.test.ts поруч із кодом.
- До бази звертаємося лише через service.ts, не з routes.ts.
- Поля відповідей API — camelCase.
