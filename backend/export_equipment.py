import os
import csv
import argparse
from datetime import datetime

import psycopg2
from psycopg2.extras import RealDictCursor
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), '..', 'backend', '.env'))

DB_CONFIG = {
    'host':     os.getenv('DB_HOST', 'localhost'),
    'port':     int(os.getenv('DB_PORT', 5432)),
    'user':     os.getenv('DB_USER', 'postgres'),
    'password': os.getenv('DB_PASSWORD', 'postgres'),
    'dbname':   os.getenv('DB_NAME', 'ekaunt'),
}


def fetch_equipment():
    query = """
        SELECT e.id,
               e.name,
               e.manufacturer,
               e.model,
               e.inventory_number,
               e.status,
               COALESCE(c.name, '') AS category
        FROM equipment e
        LEFT JOIN categories c ON c.id = e.category_id
        ORDER BY e.id
    """
    with psycopg2.connect(**DB_CONFIG) as conn:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute(query)
            return cur.fetchall()


def export_to_csv(rows, out_path):
    fieldnames = ['id', 'name', 'manufacturer', 'model',
                  'inventory_number', 'status', 'category']
    with open(out_path, 'w', newline='', encoding='utf-8-sig') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)


def main():
    parser = argparse.ArgumentParser(description='Экспорт оборудования в CSV')
    parser.add_argument('--out', default='equipment.csv', help='Имя выходного файла')
    args = parser.parse_args()

    try:
        rows = fetch_equipment()
    except Exception as e:
        print(f'❌ Ошибка подключения к БД: {e}')
        return

    export_to_csv(rows, args.out)
    print(f'✅ Экспортировано {len(rows)} записей в {args.out} '
          f'({datetime.now().strftime("%Y-%m-%d %H:%M:%S")})')


if __name__ == '__main__':
    main()