const Controller = require("../controllers/controller");
const router = require('express').Router()

router.get('/', Controller.getInvestments)
router.get('/add', Controller.getAddInvestment)
router.post('/add', Controller.postAddInvestment)
router.get('/:id/edit', Controller.getEditInvestment)
router.post('/:id/edit', Controller.postEditInvestment)
router.get('/:id/delete', Controller.deleteInvestment)
router.post('/:id/invest', Controller.postInvest)
router.get('/:id', Controller.getInvestmentDetail)

module.exports = router
