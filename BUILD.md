# Сборка и запуск Docker-образа

## Требования

- Установленный [Docker Desktop](https://www.docker.com/products/docker-desktop/) (или Docker Engine)

> Перед первым запуском скопируйте `.env.example` в `.env`, если нужны свои переменные окружения.
> Файл `.env` не должен попадать в git.

## Локальный запуск (без Docker)

Установите зависимости:

```bash
pip install -r requirements.txt
```

Запустите приложение:

```bash
python app.py
```

Откройте `http://localhost:8000/`.

## Docker Compose (бэкенд + фронтенд)

Запуск обоих сервисов одной командой:

```bash
docker compose up --build
```

Откройте в браузере:

```
http://localhost:8080/
```

Схема работы:

- `backend` — Flask/Gunicorn, доступен только внутри сети compose как `backend:8000`
- `frontend` — Nginx с веб-интерфейсом, проксирует `/api/*` на бэкенд

Примеры внутренних запросов:

- браузер → `http://localhost:8080/api/health`
- nginx → `http://backend:8000/health`

Остановка:

```bash
docker compose down
```

## Сборка образа

В корне проекта выполните:

```bash
docker build -t docker-test-app .
```

## Запуск контейнера

```bash
docker run --rm -p 8000:8000 --name docker-test-app docker-test-app
```

С переменной окружения:

```bash
docker run --rm -p 8000:8000 -e APP_ENV=dev --name docker-test-app docker-test-app
```

> **Важно:** в браузере открывайте `http://localhost:8000/`, а не `http://0.0.0.0:8000/`.
> Адрес `0.0.0.0` используется только внутри контейнера для прослушивания порта.

## Проверка

Откройте в браузере или выполните запрос:

```bash
curl http://localhost:8000/
curl http://localhost:8000/health
curl http://localhost:8000/multiply/6/7
curl http://localhost:8000/divide/10/2
curl http://localhost:8000/10/2
```

Ожидаемый ответ от `/divide/10/2` или `/10/2`:

```json
{"a": 10, "b": 2, "operation": "divide", "result": 5.0}
```

Ожидаемый ответ от `/health`:

```json
{"status": "ok"}
```

## Перезапуск

Если контейнер был остановлен (`Ctrl+C` или `docker stop`), запустите его снова:

```bash
docker run --rm -p 8000:8000 --name docker-test-app docker-test-app
```

Если порт занят, остановите старый контейнер:

```bash
docker stop docker-test-app
```
