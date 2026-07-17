Flask Docker App

Учебный проект для тестирования Docker: Flask-бэкенд, веб-интерфейс и Docker Compose.

## Возможности

- REST API на Flask/Gunicorn
- Операции умножения и деления
- Health-check эндпоинт
- Frontend на Nginx с проксированием `/api/*` на backend
- Docker Compose для локального запуска всего стека

## Быстрый старт

```bash
cp .env.example .env
docker compose up --build
```

Откройте: http://localhost:8080/

## Структура проекта

```text
.
├── app.py                 # Flask API
├── Dockerfile             # Образ backend
├── docker-compose.yml     # Backend + frontend
├── frontend/              # Nginx + статический UI
├── requirements.txt
├── BUILD.md               # Подробная инструкция по сборке
└── SECURITY.md            # Политика безопасности
```

## Docker Hub

Backend-образ можно получить из Docker Hub:

```bash
docker pull alexus77/flask-backend:latest
docker run --rm -p 8000:8000 alexus77/flask-backend:latest
```

## Безопасность

- Секреты храните только в `.env` (файл в `.gitignore`).
- Пример конфигурации: `.env.example`.
- Backend в compose не публикует порт наружу, доступен только через frontend.
- Контейнер backend запускается от непривилегированного пользователя.
- CI проверяет зависимости (`pip-audit`) и код (`bandit`).

Подробнее: [SECURITY.md](SECURITY.md)

## Лицензия

MIT — см. [LICENSE](LICENSE).
