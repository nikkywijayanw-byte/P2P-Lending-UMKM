'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    let data = require("../data/companies.json")
    data.forEach(el => {
      delete el.id

      el.createdAt = new Date()
      el.updatedAt = new Date()
    })
    await queryInterface.bulkInsert('Companies', data)
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Companies', null, { truncate: true, cascade: true, restartIdentity: true })
  }
};
