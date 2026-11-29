const { Company } = require("../models");

const isUniqueCompanyName = (currentId = null) => {
    console.log(currentId);
    
  return async function (value, helpers) {
    if (!value) return value;

    const company = await Company.findOne({
      where: {
        name: value.toUpperCase(),
      },
    });

    if (company && company.id !== currentId) {
      return helpers.error("any.custom", {
        message: `The company ${value} is already registered.`,
      });
    }

    return value;
  };
};

module.exports = { isUniqueCompanyName };