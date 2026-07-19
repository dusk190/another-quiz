@echo off
chcp 65001 > nul
title Установка зависимостей и запуск сервера

echo --- --- ---
echo Проверка и установка зависимостей. . .
echo --- --- ---
if not exist "node_modules" (
    call npm install
)

echo --- --- ---
echo Поднятие базы данных SQLite...
echo --- --- ---
call npx prisma db push

echo --- --- ---
echo Обновление файлов интерфейса. . .
echo --- --- ---
call npm run build

if exist "server\dist" (
    echo [*] Очистка старой сборки в сервере...
    rmdir /s /q "server\dist"
)
xcopy "dist" "server\dist" /E /Y /I > nul

echo --- --- ---
echo Запуск сервера веб-приложения...
echo --- --- ---
cd server
node server.js

pause