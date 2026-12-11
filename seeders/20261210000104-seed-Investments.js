'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    let data = require("../data/investments.json")
    data.forEach(el => {
      delete el.id

      el.createdAt = new Date()
      el.updatedAt = new Date()
    })
    await queryInterface.bulkInsert('Investments', data)
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Investments', null, { truncate: true, cascade: true, restartIdentity: true })
  }
};
