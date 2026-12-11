const express = require('express');
const session = require('express-session');
const path = require('path');
const { formatRupiah } = require('./helpers/helper');
const app = express()
const port = 3000

const index = require("./routes/index")
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }))
// MVP package: Chart.js
app.use('/chartjs', express.static(path.join(__dirname, 'node_modules/chart.js/dist')))
app.use(session({
  secret: 'p2p-lending-secret',
  resave: false,
  saveUninitialized: false
}))

app.locals.formatRupiah = formatRupiah
app.use((req, res, next) => {
  res.locals.user = req.session.user || null
  res.locals.msg = req.query.msg || null
  res.locals.error = req.query.error || null
  res.locals.errors = req.query.errors ? String(req.query.errors).split('|') : []
  next()
})

app.use('/', index)

app.listen(port, () => {
  console.log(`P2P Lending app listening on port ${port}`)
})
