# Quan passa el bus? · Igualada

Mapa de la línia LC1 d’Igualada. Toca una parada per veure els tres
pròxims passos programats del dia segons l’hora local d’Igualada.

## Executar en local

Amb Node.js i npm instal·lats, executa `npm ci` i després `npm start`.
Obre `http://127.0.0.1:3001/` al navegador.

## API i Postman

- `GET /salut` comprova que el servidor respon.
- `GET /lc1/parades` retorna les parades de l’LC1 i les seves coordenades.
- `GET /lc1/parades/PF08102103/proxims?data=2026-11-30&hora=07:00`
  consulta els horaris programats de l’Hospital per a la data i hora indicades.

`bus-igualada.postman_collection.json` conté les primeres proves de l’API,
incloent-hi les rutes amb dades de demostració.

## Font dels horaris

Dades GTFS de la Generalitat de Catalunya, línia LC1 (`route_id` 1082).
El mapa mostra horaris programats. Per actualitzar-los, descarrega el GTFS
i executa `python3 scripts/importa-lc1.py /ruta/al/fitxer.zip`.
