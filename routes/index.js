const Controller = require("../controllers/controller");
const { isLoggedIn } = require("../middlewares/auth");

const router = require('express').Router()
const authrouter = require("./auth")
const companyrouter = require("./company")
const investmentrouter = require("./investment")
const portfoliorouter = require("./portfolio")

router.get('/', Controller.landing)

router.use('/', authrouter)

// semua route di bawah ini wajib login
router.use(isLoggedIn)
router.use('/company', companyrouter)
router.use('/investments', investmentrouter)
router.use('/portfolios', portfoliorouter)

module.exports = router
