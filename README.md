# ROKADA site

Сайт [rokada-nn.ru](https://rokada-nn.ru): каталог, карточки оборудования и форма обращения. Next.js 16, React 19.

## Требования

Node.js 22 или новее, pnpm 10.32.0. API каталога — отдельный проект `safety-api`.

## Запуск

Откройте корень проекта в IDE. Скопируйте `.env.example` в `.env.local` и укажите адрес запущенного API.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Локальный адрес: http://localhost:3000.

```sh
pnpm build
pnpm start
```

## Настройки

`API_URL` — адрес API для сервера Next.js, `NEXT_PUBLIC_API_URL` — адрес для браузера. `ROOT_ID` и `NEXT_PUBLIC_ROOT_ID` для этого сайта равны `2`.

В рабочей конфигурации API доступен по https://safety-api.ru. Параметры `NEXT_PUBLIC_*` включаются в браузерную сборку; после изменения нужна повторная сборка.

## Проверки и сборка для сервера

```sh
pnpm typecheck
pnpm lint
pnpm test
```

Подробности проверки API, изображений и совместимой выкладки: [QUALITY-CHECKS-RU.md](docs/QUALITY-CHECKS-RU.md). Dockerfile собирает исправленный Sharp из исходников с системным libvips для CPU рабочего сервера; эту стадию нужно сохранять при обновлении образа.
