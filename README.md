# tempo-api — навчальний репозиторій кейса C26

«Темп» — вигадана мережа фітнес-клубів. Застосунок дає клієнтам записуватися на групові заняття й керувати абонементом. Репозиторій відтворює кейс C26 (M3T3, theory-1 і theory-2): код, тікет, PR #431 і workflow AI-рев'ю з обох теорій.

## Гілки

| Гілка | Що в ній |
| --- | --- |
| `main` | Стан до TEMPO-731. Workflow з theory-2: `ai-review.yml` (два job: рев'ю лише з читанням і публікація) і `ai-review-skip.yml` (ручний пропуск для PR із форків) |
| `theory-1` | Те саме, але `ai-review.yml` — workflow з theory-1: один job, два проходи, коментарі на рядках через інструмент дії, Claude GitHub App |
| `feature/TEMPO-731-cancel-refund` | PR #431 з кейса, від `main` |
| `feature/TEMPO-731-cancel-refund-t1` | Той самий diff, від `theory-1` |

## Тікети

У реальному проєкті тікет живе в трекері, і крок «Зібрати вхід» бере його звідти. Щоб не ускладнювати сетап, тут тікети лежать у `.jira/`: один файл на тікет, `.jira/TEMPO-731.md`.

Крок бере ключ із назви гілки і читає файл із базової гілки PR. Тому PR не може змінити тікет, за яким його перевіряють. Немає ключа в назві гілки або файлу тікета — job падає до виклику моделі.

## Як запустити рев'ю у своєму форку

Потрібен ключ Anthropic API. Створіть його в Claude Console (platform.claude.com) в окремому workspace з місячним лімітом.

1. Зробіть форк репозиторію. Зніміть позначку «Copy the `main` branch only»: потрібні всі гілки.
2. У форку відкрийте вкладку Actions і ввімкніть workflow.
3. Додайте секрет: Settings → Secrets and variables → Actions → New repository secret, ім'я `ANTHROPIC_API_KEY`.
4. Перевірте мітки `ai-review`, `ai-review-skip` і `docs`. Якщо їх немає, створіть:

   ```bash
   gh label create ai-review --repo <ваш-логін>/c26-tempo
   gh label create ai-review-skip --repo <ваш-логін>/c26-tempo
   gh label create docs --repo <ваш-логін>/c26-tempo
   ```

5. Для workflow з theory-1 установіть Claude GitHub App (github.com/apps/claude) на форк. Workflow з theory-2 працює з токеном job і App не потребує.
6. Додайте правило для гілок `main` і `theory-1`: обов'язкова перевірка `AI review` і «Require conversation resolution before merging».
7. Відкрийте PR усередині свого форку:
   - theory-2: база `main`, гілка `feature/TEMPO-731-cancel-refund`;
   - theory-1: база `theory-1`, гілка `feature/TEMPO-731-cancel-refund-t1`.

   У веб-інтерфейсі виберіть базою свій форк, а не цей репозиторій. Для `gh` спершу виконайте `gh repo set-default <ваш-логін>/c26-tempo`:

   ```bash
   gh pr create --base main --head feature/TEMPO-731-cancel-refund --label ai-review --fill
   ```

PR із форка в цей репозиторій рев'ю не запускає: у таких прогонах немає секретів (theory-2).

## Модель і вартість

Workflow фіксують `--model claude-opus-5-5`: для рев'ю радимо Opus. Щоб заощадити, поставте `claude-sonnet-5-5` або `claude-haiku-5-5`. Міняйте рядок `--model` у `.github/workflows/ai-review.yml` базової гілки (`main` або `theory-1`) свого форку. Не міняйте його в гілці PR: тоді зміна workflow потрапить у diff, який читає агент.

Кожен прохід обмежено `--max-budget-usd 1`, у рев'ю два проходи.

## Відмінності від кейса

- У кейсі репозиторій приватний. Цей репозиторій публічний: на GitHub Free правила для гілок працюють лише в публічних репозиторіях.
- Тікети лежать у `.jira/`, а не в Jira. Секретів Jira немає.
- Job із агентом задає `CLAUDE_CODE_SUBPROCESS_ENV_SCRUB: "1"`: ключ API не потрапляє в оточення команд, які запускає агент.
- Інтеграційних тестів і staging-бази немає: `ci.yml` запускає typecheck, lint і unit-тести.

## Перевірка змін

```bash
corepack enable
pnpm install
pnpm lint && pnpm typecheck && pnpm test
```
