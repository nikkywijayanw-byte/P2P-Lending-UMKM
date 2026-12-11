'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Companies', 'companyLogo', { type: Sequelize.STRING });
    await queryInterface.addColumn('Companies', 'location', { type: Sequelize.STRING });
    await queryInterface.addColumn('Companies', 'email', { type: Sequelize.STRING });
    await queryInterface.addColumn('Companies', 'description', { type: Sequelize.TEXT });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Companies', 'companyLogo');
    await queryInterface.removeColumn('Companies', 'location');
    await queryInterface.removeColumn('Companies', 'email');
    await queryInterface.removeColumn('Companies', 'description');
  }
};
