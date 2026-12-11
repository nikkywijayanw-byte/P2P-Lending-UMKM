'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Portfolio extends Model {
    static associate(models) {
      Portfolio.belongsTo(models.User, { foreignKey: 'UserId' })
      Portfolio.belongsTo(models.Investment, { foreignKey: 'InvestmentId' })
    }
  }
  Portfolio.init({
    UserId: DataTypes.INTEGER,
    InvestmentId: DataTypes.INTEGER,
    amount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        notNull: { msg: 'Jumlah pendanaan wajib diisi' },
        isInt: { msg: 'Jumlah pendanaan harus berupa angka' },
        min: { args: [100000], msg: 'Jumlah pendanaan minimal Rp 100.000' }
      }
    }
  }, {
    sequelize,
    modelName: 'Portfolio',
  });
  return Portfolio;
};
