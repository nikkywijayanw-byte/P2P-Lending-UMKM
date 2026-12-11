'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    let data = require("../data/profiles.json")
    data.forEach(el => {
      delete el.id

      el.createdAt = new Date()
      el.updatedAt = new Date()
    })
    await queryInterface.bulkInsert('Profiles', data)
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Profiles', null, { truncate: true, cascade: true, restartIdentity: true })
  }
};
