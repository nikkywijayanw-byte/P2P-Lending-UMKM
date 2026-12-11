'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addConstraint('Portfolios', {
      fields: ['UserId', 'InvestmentId'],
      type: 'unique',
      name: 'unique_user_investment'
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.removeConstraint('Portfolios', 'unique_user_investment');
  }
};
