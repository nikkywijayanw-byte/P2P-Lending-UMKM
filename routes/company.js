const Controller = require("../controllers/controller");
const router = require('express').Router()

router.get('/add', Controller.getAddCompany)
router.post('/add', Controller.postAddCompany)

module.exports = router
