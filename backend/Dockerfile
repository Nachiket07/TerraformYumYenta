FROM python:3.11.7 AS builder

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    FLASK_APP=server.py

WORKDIR /app

RUN python -m venv .venv

#Now using gunicorn for production
COPY requirements.txt ./
RUN .venv/bin/pip install --upgrade pip && .venv/bin/pip install -r requirements.txt gunicorn

# Final lightweight image
FROM python:3.11.7-slim

WORKDIR /app

COPY --from=builder /app/.venv .venv/
COPY . .

# Set environment variables
ENV PATH="/app/.venv/bin:$PATH"

EXPOSE 8080
# Run using Gunicorn (no dev server warning)
CMD ["gunicorn", "-w", "4", "-b", "0.0.0.0:8080", "server:app"]
