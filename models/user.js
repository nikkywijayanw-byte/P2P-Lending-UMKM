'use strict';
const { Model } = require('sequelize');
const bcrypt = require('bcryptjs');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {

      User.hasOne(models.Profile, { foreignKey: 'UserId' })
      User.hasOne(models.Company, { foreignKey: 'UserId' })

      User.hasMany(models.Portfolio, { foreignKey: 'UserId' })
      User.belongsToMany(models.Investment, { through: models.Portfolio, foreignKey: 'UserId', otherKey: 'InvestmentId' })
    }


    get displayName() {
      return this.username || this.email
    }
  }
  User.init({
    username: DataTypes.STRING,
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: { msg: 'Email sudah terdaftar' },
      validate: {
        notNull: { msg: 'Email wajib diisi' },
        notEmpty: { msg: 'Email wajib diisi' },
        isEmail: { msg: 'Format email tidak valid' }
      }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Password wajib diisi' },
        notEmpty: { msg: 'Password wajib diisi' },
        len: { args: [8, 100], msg: 'Password minimal 8 karakter' }
      }
    },
    role: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Role wajib dipilih' },
        isIn: { args: [['umkm', 'investor']], msg: 'Role harus umkm atau investor' }
      }
    }
  }, {
    sequelize,
    modelName: 'User',
    hooks: {
      // hook: hash password sebelum disimpan
      beforeCreate(user) {
        user.password = bcrypt.hashSync(user.password, 10)
      }
    }
  });
  return User;
};
