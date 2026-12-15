# eKaunt, v1.0.0
> Учёт техники и оборудования IT-компании

## Технологический стек
| Технология | Применение |
| :--- | :--- |
| 🟨 JavaScript | Основной язык |
| ⚛️ React | Frontend |
| ⚙️ Node.js + Express | Backend |
| 🐘 PostgreSQL | База данных | 
| 🐍 Python | Импорт и обработка данных |
| 👾 GitHub | Контроль версий |

## Установка React
```bash
npm create vite@latest
```

## Процесс сборки
1. Select a framework: React
2. Select a variant: JavaScript
3. Which linter to use? Oxlint
4. Add Vite DevTools? Yes

## Запуск локального сервера
```bash
npm run dev
npm run dev -- --host
```

## Установка Node.js и Express
Переходм в директорию backend и устанавливаем зависимости
```bash
npm init -y
npm install express cors
```
Запуск сервера:
```bash
node index.js