const bcrypt = require('bcryptjs');
const { User, Profile, Company, Investment, Portfolio } = require('../models');

class Controller {

    static handleError(err, res, redirectUrl) {
        if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
            const errors = err.errors.map(e => e.message).join('|')
            return res.redirect(`${redirectUrl}?errors=${encodeURIComponent(errors)}`)
        }
        console.log(err)
        res.send(err.message || err)
    }


    static async landing(req, res) {
        try {
            res.render('landing')
        } catch (error) {
            res.send(error)
        }
    }

    static async getRegister(req, res) {
        try {
            res.render('register')
        } catch (error) {
            res.send(error)
        }
    }

    static async postRegister(req, res) {
        try {
            const { username, email, password, role, fullName, address, phoneNumber } = req.body
            if (role === 'investor') {
                return res.redirect('/register?errors=' + encodeURIComponent('Role investor belum tersedia, silakan pilih umkm'))
            }
            const user = User.build({ username, email, password, role })
            const profile = Profile.build({ fullName, address, phoneNumber: phoneNumber || null })

   
            let errors = []
            for (const model of [user, profile]) {
                try {
                    await model.validate()
                } catch (err) {
                    errors.push(...err.errors.map(e => e.message))
                }
            }
            if (errors.length) {
                return res.redirect(`/register?errors=${encodeURIComponent(errors.join('|'))}`)
            }

            await user.save()
            profile.UserId = user.id
            await profile.save()
            res.redirect('/login?msg=' + encodeURIComponent('Registrasi berhasil, silakan login'))
        } catch (error) {
            Controller.handleError(error, res, '/register')
        }
    }

    static async getLogin(req, res) {
        try {
            res.render('login')
        } catch (error) {
            res.send(error)
        }
    }

    static async postLogin(req, res) {
        try {
            const { email, password, role } = req.body
            if (role === 'investor') {
                return res.redirect('/login?error=' + encodeURIComponent('Role investor belum tersedia, silakan pilih umkm'))
            }
            if (role !== 'umkm') {
                return res.redirect('/login?error=' + encodeURIComponent('Role wajib dipilih'))
            }
            const user = await User.findOne({ where: { email: email || '', role } })
            if (user && bcrypt.compareSync(password || '', user.password)) {
                req.session.user = { id: user.id, username: user.displayName, email: user.email, role: user.role }
                return res.redirect('/investments')
            }
            res.redirect('/login?error=' + encodeURIComponent('Email atau password salah'))
        } catch (error) {
            res.send(error)
        }
    }

    static async logout(req, res) {
        try {
            req.session.destroy(() => {
                res.redirect('/login?msg=' + encodeURIComponent('Anda berhasil logout'))
            })
        } catch (error) {
            res.send(error)
        }
    }


    static async getInvestments(req, res) {
        try {
            const { search, sort } = req.query
            const investments = await Investment.getAll(search, sort)
            res.render('investments', { investments, search: search || '', sort: sort || 'newest' })
        } catch (error) {
            res.send(error)
        }
    }

    static async getInvestmentDetail(req, res) {
        try {
            const investment = await Investment.findByPk(req.params.id, {
                include: [
                    { model: Company },
                    { model: User, attributes: ['id', 'username', 'email'] }
                ]
            })
            if (!investment) {
                return res.redirect('/investments?error=' + encodeURIComponent('Investasi tidak ditemukan'))
            }
            const funded = investment.Users.reduce((total, u) => total + u.Portfolio.amount, 0)
            const remaining = Math.max(investment.amount - funded, 0)
            res.render('investment-detail', { investment, funded, chartData: [funded, remaining] })
        } catch (error) {
            res.send(error)
        }
    }

    static async postInvest(req, res) {
        const { id } = req.params
        try {
            const investment = await Investment.findByPk(id, { include: Company })
            if (!investment) {
                return res.redirect('/investments?error=' + encodeURIComponent('Investasi tidak ditemukan'))
            }
            const UserId = req.session.user.id
            if (investment.Company.UserId === UserId) {
                return res.redirect(`/investments/${id}?error=` + encodeURIComponent('Anda tidak dapat mendanai investasi milik sendiri'))
            }


            await Portfolio.build({ UserId, InvestmentId: id, amount: req.body.amount }).validate()
            const amount = Number(req.body.amount)

            const portfolio = await Portfolio.findOne({ where: { UserId, InvestmentId: id } })
            if (portfolio) {
                await portfolio.update({ amount: portfolio.amount + amount })
            } else {
                await Portfolio.create({ UserId, InvestmentId: id, amount })
            }
            res.redirect('/portfolios?msg=' + encodeURIComponent(`Berhasil mendanai ${investment.name}`))
        } catch (error) {
            Controller.handleError(error, res, `/investments/${id}`)
        }
    }

    static async getPortfolios(req, res) {
        try {
            const portfolios = await Portfolio.findAll({
                where: { UserId: req.session.user.id },
                include: { model: Investment, include: Company },
                order: [['createdAt', 'DESC']]
            })
            const labels = portfolios.map(p => p.Investment.name)
            const data = portfolios.map(p => p.amount)
            const total = data.reduce((sum, n) => sum + n, 0)
            res.render('portfolios', { portfolios, labels, data, total })
        } catch (error) {
            res.send(error)
        }
    }


    static async getAddCompany(req, res) {
        try {
            const company = await Company.findOne({ where: { UserId: req.session.user.id } })
            if (company) {
                return res.redirect('/investments?error=' + encodeURIComponent('Anda sudah memiliki company'))
            }
            res.render('company-form')
        } catch (error) {
            res.send(error)
        }
    }

    static async postAddCompany(req, res) {
        try {
            const { name, companyLogo, location, email, description } = req.body
            await Company.create({
                name, companyLogo, location, description,
                email: email || null,
                UserId: req.session.user.id
            })
            res.redirect('/investments/add?msg=' + encodeURIComponent('Company berhasil dibuat'))
        } catch (error) {
            Controller.handleError(error, res, '/company/add')
        }
    }


    static async getAddInvestment(req, res) {
        try {
            const company = await Company.findOne({ where: { UserId: req.session.user.id } })
            if (!company) {
                return res.redirect('/company/add?error=' + encodeURIComponent('Buat company terlebih dahulu'))
            }
            res.render('investment-form', { investment: null, action: '/investments/add' })
        } catch (error) {
            res.send(error)
        }
    }

    static async postAddInvestment(req, res) {
        try {
            const company = await Company.findOne({ where: { UserId: req.session.user.id } })
            if (!company) {
                return res.redirect('/company/add?error=' + encodeURIComponent('Buat company terlebih dahulu'))
            }
            const { name, description, InvestmentType, amount } = req.body
            await Investment.create({ name, description, InvestmentType, amount, CompanyId: company.id })
            res.redirect('/investments?msg=' + encodeURIComponent(`Investasi ${name} berhasil ditambahkan`))
        } catch (error) {
            Controller.handleError(error, res, '/investments/add')
        }
    }


    static async findOwned(id, userId) {
        const investment = await Investment.findByPk(id, { include: Company })
        if (!investment || investment.Company.UserId !== userId) return null
        return investment
    }

    static async getEditInvestment(req, res) {
        try {
            const investment = await Controller.findOwned(req.params.id, req.session.user.id)
            if (!investment) {
                return res.redirect('/investments?error=' + encodeURIComponent('Investasi tidak ditemukan atau bukan milik Anda'))
            }
            res.render('investment-form', { investment, action: `/investments/${investment.id}/edit` })
        } catch (error) {
            res.send(error)
        }
    }

    static async postEditInvestment(req, res) {
        const { id } = req.params
        try {
            const investment = await Controller.findOwned(id, req.session.user.id)
            if (!investment) {
                return res.redirect('/investments?error=' + encodeURIComponent('Investasi tidak ditemukan atau bukan milik Anda'))
            }
            const { name, description, InvestmentType, amount } = req.body
            await investment.update({ name, description, InvestmentType, amount })
            res.redirect('/investments?msg=' + encodeURIComponent(`Investasi ${investment.name} berhasil diubah`))
        } catch (error) {
            Controller.handleError(error, res, `/investments/${id}/edit`)
        }
    }


    static deleteInvestment(req, res) {
        const { id } = req.params
        let deleted
        Controller.findOwned(id, req.session.user.id)
            .then(investment => {
                if (!investment) {
                    throw new Error('Investasi tidak ditemukan atau bukan milik Anda')
                }
                deleted = investment
                return Investment.destroy({ where: { id } })
            })
            .then(() => {
                res.redirect('/investments?msg=' + encodeURIComponent(`Investasi ${deleted.name} berhasil dihapus`))
            })
            .catch(err => {
                res.redirect('/investments?error=' + encodeURIComponent(err.message))
            })
    }
}

module.exports = Controller
