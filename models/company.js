'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Company extends Model {
    static associate(models) {
      Company.belongsTo(models.User, { foreignKey: 'UserId' })
      
      Company.hasMany(models.Investment, { foreignKey: 'CompanyId' })
    }
  }
  Company.init({
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Nama company wajib diisi' },
        notEmpty: { msg: 'Nama company wajib diisi' }
      }
    },
    companyLogo: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Logo company wajib diisi' },
        notEmpty: { msg: 'Logo company wajib diisi' },
        isUrl: { msg: 'Logo company harus berupa URL yang valid' }
      }
    },
    location: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Lokasi wajib diisi' },
        notEmpty: { msg: 'Lokasi wajib diisi' }
      }
    },
    email: {
      type: DataTypes.STRING,
      validate: {
        isEmail: { msg: 'Format email company tidak valid' }
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notNull: { msg: 'Deskripsi company wajib diisi' },
        notEmpty: { msg: 'Deskripsi company wajib diisi' }
      }
    },
    UserId: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'Company',
  });
  return Company;
};
