FROM php:8.2-apache

# Ekstensi yang dipakai aplikasi: PDO MySQL dan multibyte string (mb_strlen).
RUN apt-get update \
    && apt-get install -y --no-install-recommends libonig-dev \
    && docker-php-ext-install pdo_mysql mbstring \
    && rm -rf /var/lib/apt/lists/*

RUN echo "date.timezone=Asia/Jakarta" > /usr/local/etc/php/conf.d/timezone.ini
COPY security.conf /etc/apache2/conf-enabled/zz-sispark.conf
