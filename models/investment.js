'use strict';
const { Model, Op } = require('sequelize');
const { formatRupiah } = require('../helpers/helper');

module.exports = (sequelize, DataTypes) => {
  class Investment extends Model {
    static associate(models) {
      Investment.belongsTo(models.Company, { foreignKey: 'CompanyId' })
      Investment.hasMany(models.Portfolio, { foreignKey: 'InvestmentId' })
      Investment.belongsToMany(models.User, { through: models.Portfolio, foreignKey: 'InvestmentId', otherKey: 'UserId' })
    }

  
    static getAll(search, sort) {
      const options = {
        include: [{ model: sequelize.models.Company }],
        order: [['createdAt', 'DESC']]
      }
      if (search) {
        options.where = { name: { [Op.iLike]: `%${search}%` } }
      }
      if (sort === 'amount_asc') options.order = [['amount', 'ASC']]
      if (sort === 'amount_desc') options.order = [['amount', 'DESC']]
      return Investment.findAll(options)
    }
  }
  Investment.init({
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Nama investasi wajib diisi' },
        notEmpty: { msg: 'Nama investasi wajib diisi' }
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notNull: { msg: 'Deskripsi investasi wajib diisi' },
        notEmpty: { msg: 'Deskripsi investasi wajib diisi' }
      }
    },
    InvestmentType: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Tipe investasi wajib dipilih' },
        isIn: { args: [['low risk', 'high risk']], msg: 'Tipe investasi harus low risk atau high risk' }
      }
    },
    amount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        notNull: { msg: 'Jumlah dana wajib diisi' },
        isInt: { msg: 'Jumlah dana harus berupa angka' },
        min: { args: [1000000], msg: 'Jumlah dana minimal Rp 1.000.000' }
      }
    },
    CompanyId: DataTypes.INTEGER,
  
    formattedAmount: {
      type: DataTypes.VIRTUAL,
      get() {
        return formatRupiah(this.amount)
      }
    }
  }, {
    sequelize,
    modelName: 'Investment',
  });
  return Investment;
};
