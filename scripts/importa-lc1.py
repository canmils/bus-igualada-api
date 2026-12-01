import csv
import io
import json
import sys
from pathlib import Path
from zipfile import ZipFile

with ZipFile(sys.argv[1]) as gtfs:
    def files(nom):
        with gtfs.open(f'{nom}.txt') as fitxer:
            yield from csv.DictReader(io.TextIOWrapper(fitxer, encoding='utf-8-sig'))

    expedicions = {
        fila['trip_id']: fila['service_id']
        for fila in files('trips')
        if fila['route_id'] == '1082'
    }

    passos = {}
    for fila in files('stop_times'):
        servei = expedicions.get(fila['trip_id'])
        if servei and fila['pickup_type'] in ('', '0') and fila['departure_time']:
            passos.setdefault(fila['stop_id'], []).append({
                'hora': fila['departure_time'],
                'servei': servei,
            })

    parades = []
    for fila in files('stops'):
        identificador = fila['stop_id']
        if identificador in passos:
            parades.append({
                'id': identificador,
                'nom': fila['stop_name'],
                'lat': float(fila['stop_lat']),
                'lon': float(fila['stop_lon']),
                'passos': passos[identificador],
            })

    serveis = set(expedicions.values())
    dades = {
        'linia': 'LC1',
        'parades': parades,
        'calendari': [f for f in files('calendar') if f['service_id'] in serveis],
        'excepcions': [f for f in files('calendar_dates') if f['service_id'] in serveis],
    }

hospital = next((p for p in parades if p['id'] == 'PF08102103'), None)
if hospital is None or len(parades) < 2:
    raise SystemExit('El GTFS no conté les parades esperades de l’LC1.')

sortida = Path('data/lc1.json')
sortida.write_text(json.dumps(dades, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'{sortida}: {len(parades)} parades')
print(f"Hospital: {hospital['id']} | {hospital['lat']}, {hospital['lon']}")
