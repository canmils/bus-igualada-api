const express = require('express')
const lc1 = require('./data/lc1.json')

const app = express()

// Dades fictícies per a les primeres proves amb Postman.
const parades = [
  { id: 1, nom: 'Hospital', linia: 'LC1', horaris: ['18:05', '18:25', '18:45'] },
  { id: 2, nom: 'Plaça Castells', linia: 'LC1', horaris: ['18:12', '18:32', '18:52'] }
]

const dies = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']

app.get('/salut', (req, res) => {
  res.json({ estat: 'ok', servei: 'Bus Igualada API' })
})

app.get('/parades', (req, res) => {
  res.json(parades.map(({ id, nom, linia }) => ({ id, nom, linia })))
})

app.get('/parades/:id/proxims', (req, res) => {
  const parada = parades.find((parada) => String(parada.id) === req.params.id)
  if (!parada) {
    return res.status(404).json({ error: 'Parada desconeguda' })
  }

  const hora = req.query.hora
  if (typeof hora !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) {
    return res.status(400).json({ error: 'Indica una hora en format HH:MM' })
  }

  const proxims = parada.horaris.filter((pas) => pas >= hora).sort()
  res.json({ parada: parada.nom, linia: parada.linia, proxims })
})

// Parades i horaris oficials de l’LC1.
app.get('/lc1/parades', (req, res) => {
  res.json(lc1.parades.map(({ id, nom, lat, lon }) => ({ id, nom, lat, lon })))
})

function responProxims(id, req, res) {
  const parada = lc1.parades.find((parada) => parada.id === id)
  if (!parada) {
    return res.status(404).json({ error: 'Parada desconeguda' })
  }

  const { data, hora } = req.query

  if (typeof data !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    return res.status(400).json({ error: 'Indica una data en format AAAA-MM-DD' })
  }

  const dia = new Date(`${data}T00:00:00Z`)
  if (Number.isNaN(dia.getTime()) || dia.toISOString().slice(0, 10) !== data) {
    return res.status(400).json({ error: 'La data no és vàlida' })
  }

  if (typeof hora !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) {
    return res.status(400).json({ error: 'Indica una hora en format HH:MM' })
  }

  const dataGtfs = data.replaceAll('-', '')
  const diaSetmana = dies[dia.getUTCDay()]
  const serveis = new Set()

  for (const fila of lc1.calendari) {
    if (fila.start_date <= dataGtfs && dataGtfs <= fila.end_date && fila[diaSetmana] === '1') {
      serveis.add(fila.service_id)
    }
  }

  for (const fila of lc1.excepcions) {
    if (fila.date !== dataGtfs) continue
    if (fila.exception_type === '1') serveis.add(fila.service_id)
    if (fila.exception_type === '2') serveis.delete(fila.service_id)
  }

  const horaMinima = `${hora}:00`
  const proxims = parada.passos
    .filter((pas) => serveis.has(pas.servei) && pas.hora >= horaMinima && pas.hora < '24:00:00')
    .map((pas) => pas.hora)
    .sort()
    .slice(0, 3)

  res.json({ parada: parada.nom, linia: lc1.linia, data, proxims })
}

app.get('/lc1/parades/:id/proxims', (req, res) => {
  responProxims(req.params.id, req, res)
})

app.get('/lc1/hospital/proxims', (req, res) => {
  responProxims('PF08102103', req, res)
})
app.use(express.static(require('node:path').join(__dirname, 'public')))
const port = Number(process.env.PORT ?? 3001)
const host = process.env.PORT ? '0.0.0.0' : '127.0.0.1'

app.listen(port, host, (error) => {
  if (error) {
    console.error('No s’ha pogut arrencar l’API:', error.message)
    process.exitCode = 1
    return
  }

  console.log(`API en marxa al port ${port}`)
})