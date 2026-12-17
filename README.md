# QuickGuide

Бесплатные гиды по 35 городам Европы: что посмотреть, где поесть, практические советы и самостоятельные прогулки Explore с аудио и картой. Сайт: quickguide.app (ещё не запущен).

Free city guides for European cities. Technical notes for Claude and developers: [CLAUDE.md](CLAUDE.md).

## Как это устроено

- **Всё в этом репозитории.** Тексты и данные лежат в папке `content/`, сайт собирается из них. Одна цифра хранится в одном месте и показывается одинаково на всех страницах.
- **Каждое изменение — pull request.** Агенты Claude предлагают правки, ты смотришь и нажимаешь Merge. Только после этого правка попадает на сайт.
- **У каждого факта есть источник и дата проверки.** Цены, часы и выходные дни хранятся как отдельные записи; без источника факт не публикуется.

## Где что лежит

| Папка | Что внутри |
| --- | --- |
| `content/cities.yaml` | Список 35 городов в твоём порядке |
| `content/cities/barcelona/` | Барселона: страница города, 15 Sites, маршрут Explore «One day» |
| `src/` | Шаблоны страниц и стили (цвета и шрифты из Figma) |
| `.claude/skills/` | Правила для агентов: редакционный стандарт, «живой текст» без признаков ИИ (natural-writing, 30 правил по статье Wikipedia «Signs of AI writing»), проверка фактов, SEO/GEO, соцсети |
| `.claude/agents/` | Агенты Writer (пишет) и Reviewer (проверяет) |
| `scripts/` | Автоматические проверки: тексты (`lint:content`) и SEO/GEO собранного сайта (`audit:seo`: sitemap, canonical, заголовки, разметка JSON-LD, битые ссылки, доступ ИИ-краулеров) |

## Как принять изменения (merge)

1. Открой вкладку **Pull requests** в репозитории.
2. Открой нужный PR. Вкладка **Files changed** покажет, что изменилось.
3. Внизу должна быть зелёная галочка проверки **Check** — значит, сайт собирается и проходит SEO-аудит.
4. Нажми **Merge pull request** → **Confirm merge**.

## Хостинг (Cloudflare Workers)

Сайт статический и живёт на Cloudflare Workers Static Assets. Настройки в `wrangler.jsonc`: папка `dist/`, адреса без `.html`, своя страница 404.

Подключение (один раз, делает владелец аккаунта Cloudflare):
1. dash.cloudflare.com → **Workers & Pages** → **Create** → **Import a repository**.
2. Подключите GitHub и выберите репозиторий `LUXDesign13/quickguide`.
3. Настройки сборки: **Build command** `npm run build`, **Deploy command** `npx wrangler deploy`, ветка `main`. Имя проекта возьмётся из `wrangler.jsonc` (`quickguide`).
4. Включите сборки для остальных веток (**non-production branch builds**): тогда к каждому PR придёт ссылка на превью.
5. Домен: в настройках Worker → **Domains & Routes** → **Add custom domain** → `quickguide.app` (домен должен быть добавлен в тот же аккаунт Cloudflare).
6. В настройках домена **не включайте** «Block AI bots» / «AI Crawl Control → Block»: ИИ-краулеры нам нужны. После запуска проверка: `npm run audit:seo -- --live https://quickguide.app`.

После этого каждый мердж в `main` публикует сайт автоматически.

Пока домен не подключён, сайт работает на `quickguide.design-e87.workers.dev`. Файл `public/_headers` закрывает от поисковиков только адреса `*.workers.dev` (заголовок `X-Robots-Tag: noindex`). На `quickguide.app` правило не действует, поэтому после подключения домена ничего менять не нужно.

## Фото и места

- **Фото:** Wikimedia Commons (CC0, CC BY, CC BY-SA) и Pexels, правила в скилле `photos`. Кандидатов ищет `npm run find:photos -- "Casa Batlló Barcelona"`, выбирает агент `photo-editor`. Для Pexels нужен бесплатный ключ: pexels.com/api → Your API key, затем переменная `PEXELS_API_KEY` (в настройках окружения Claude, не в репозитории). Без ключа ищется только Commons.
- **Места для Along the Way:** `content/cities/<city>/places/*.yaml`, агент `scout`. Ваши списки идут как подсказки: каждое место проверяется по официальному сайту (адрес, часы, открыто ли сейчас). Отзывы и рейтинги не копируются, Google Maps не скрейпится.

## Статус

Фаза 0: основа проекта. Страницы Барселоны пока заглушки (скрыты от поисковиков, `noindex`); тексты добавит агент Writer на следующем шаге.

## Запуск локально (для разработчика)

```
npm install
npm run dev
```
