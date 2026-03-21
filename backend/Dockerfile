FROM python:3.11-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Create a startup script that runs migrations then starts gunicorn
RUN echo '#!/bin/sh\n\
python manage.py migrate --run-syncdb 2>/dev/null || true\n\
exec gunicorn core.wsgi:application \\\n\
  --bind 0.0.0.0:8000 \\\n\
  --workers 2 \\\n\
  --timeout 60 \\\n\
  --access-logfile - \\\n\
  --error-logfile -\n\
' > /app/start.sh && chmod +x /app/start.sh

EXPOSE 8000

CMD ["/app/start.sh"]
