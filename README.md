# Seenly

Трекер просмотренных фильмов и сериалов. Pet-проект: Next.js PWA, Prisma, PostgreSQL.

## Стек

- Приложение: Next.js (App Router) + TypeScript + Tailwind + PWA
- Состояние: TanStack Query + Zustand
- Auth: Auth.js + Яндекс ID
- Данные: PostgreSQL + Prisma
- Монорепа: Turborepo (`apps/web`, `apps/worker`, `packages/db`, `packages/shared`)
- Деплой: свой VPS (Docker Compose: app + worker + Postgres + Caddy)

## Правила продукта (MVP)

- Профиль публичный, оценки видны, список «Хочу» скрыт
- RU-интерфейс: `title` TMDB `language=ru`, фолбэк en / original
- Adult-контент TMDB не фильтруем на старте
- Общая оценка сериала = ceil(среднее по оценённым сезонам), пока не задана вручную
- Офлайн: last-write-wins по полю; кэш только открытых/добавленных тайтлов

## Структура репозитория

```text
apps/
  web/                     веб-приложение Next.js и PWA
    app/                   маршруты App Router, favicon и обработчик Auth.js
    pages/                 служебный каталог Next.js с пояснением
    proxy.ts               определение локали запроса
    public/                публичные иконки и PWA-манифест
    src/
      app/                 сборка приложения, провайдеры и layout локали
      pages/               home, search, title, library, login, profile,
                           public-profile, settings
      widgets/
        cards/             группа отдельных виджетов карточек
        collections/       подборки на главной, в библиотеке и карточке
        personal-lists/    списки библиотеки по статусам
        title-collections/ выбор подборки для фильма или сериала
        title-grid/        сетка фильмов и сериалов
        watching/          продолжение просмотра
        premieres/         ближайшие серии
        home-releases/     новинки
        home-trailers/     трейлеры будущих фильмов
        navigation/        боковая навигация и нижние вкладки
      features/
        auth/              вход через Яндекс, сессия и серверный Auth.js
        offline-sync/      состояние очереди офлайн-действий
      entities/
        title/             фильмы и сериалы: TMDB, сезоны, эпизоды, постер
      shared/
        ui/                базовые элементы управления, включая Button
        layouts/           общий PageLayout с местами для навигации и контента
        styles/            глобальные стили и адаптивные правила
        theme/             переключатель темы
        scripts/           общие утилиты и правила офлайн-доступа
        i18n/              маршрутизация по языку и словари ru/en
  worker/                  фоновые задачи
packages/
  db/                      Prisma, схема PostgreSQL и миграции
  shared/                  общие для монорепозитория правила предметной области
```

Для нового экрана создайте модуль в `src/pages` и экспортируйте его из соответствующего `app/.../page.tsx`. Например, маршрут `app/[locale]/search/page.tsx` открывает экран `src/pages/search/page.tsx`, который использует каталог из `entities/title`. Корневой `pages/` резервирует имя Pages Router, чтобы Next.js не публиковал модули FSD как дополнительные URL.

Зависимости направлены сверху вниз: `app → pages → widgets → features → entities → shared`. Слой может обращаться напрямую к любому нижележащему. Например, `src/app` передаёт навигационный виджет в общий `shared/layouts/PageLayout` как параметры. Публичные ресурсы с постоянным URL храните в `public/`; для изображений, импортируемых в код и общих для нескольких экранов, используйте `shared/assets/` при их появлении.

Правила структуры виджетов описаны в [AGENT.md](./AGENT.md). Внешний импорт проходит через `index.ts` виджета. Например, `import { Collections } from '@/widgets/collections'`.

## Локальный запуск

1. Скопируйте `.env.example` → `.env`, `apps/web/.env.example` → `apps/web/.env.local` и `packages/db/.env.example` → `packages/db/.env`. Укажите одинаковый локальный `DATABASE_URL` в приложении и пакете БД (ключи TMDB и Яндекс можно позже).
2. `pnpm install` и `pnpm db:generate` (первоначальная настройка и после изменения схемы Prisma).
3. Из корня проекта запустите `pnpm dev`. Команда запускает PostgreSQL (существующую локальную базу или Docker Compose), применяет миграции и запускает фронтенд и worker. Если локальной базы ещё нет, нужен Docker Desktop.

Web: http://localhost:3000

Ключ TMDB держите только на сервере. На карточках нужна атрибуция TMDB.

## Регистрация и вход

Откройте `/login` и продолжите через Яндекс ID. При первом входе Auth.js создаёт аккаунт в PostgreSQL, при повторном находит его по идентификатору Яндекса. Выйти можно из своего профиля на `/me`.

Для локального тестирования без Яндекса после применения миграций и генерации клиента Prisma задайте в `apps/web/.env.local` значения `AUTH_URL=http://localhost:3000` и `TEST_PASSWORD_AUTH=true`. Перезапустите dev-сервер, откройте [вход](http://localhost:3000/login) и выберите «Регистрация». Придумайте отдельный пароль от 12 до 128 символов. Логин не зависит от регистра. Восстановление пароля для тестовых аккаунтов не предусмотрено.

Тестовый аккаунт имеет собственную библиотеку и не объединяется с Яндекс ID. Чтобы отключить вход и доступ по тестовым сессиям, установите `TEST_PASSWORD_AUTH=false` и перезапустите сервер. Пользователи и их данные сохранятся. В production тестовый вход всегда выключен.

Для локального запуска зарегистрируйте веб-приложение в [Яндекс OAuth](https://oauth.yandex.ru/) с Redirect URI `http://localhost:3000/api/auth/callback/yandex` и доступом `login:info`. В `apps/web/.env.local` задайте `AUTH_YANDEX_ID`, `AUTH_YANDEX_SECRET`, случайный `AUTH_SECRET` и `DATABASE_URL` той же базы, в которую применены миграции.
