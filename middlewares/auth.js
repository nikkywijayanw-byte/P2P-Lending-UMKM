function isLoggedIn(req, res, next) {
  if (!req.session.user) {
    return res.redirect('/login?error=' + encodeURIComponent('Silakan login terlebih dahulu'))
  }
  next()
}

module.exports = { isLoggedIn }
