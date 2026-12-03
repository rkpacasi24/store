const { Category } = require("../models");

const isUniqueCategoryName = (currentId = null) => {
  return async function (value, helpers) {
    if (!value) return value;

    const category = await Category.findOne({
      where: {
        name: value.toUpperCase(),
      },
    });

    if (category && category.id !== currentId) {
      return helpers.error("any.custom", {
        message: `The category ${value} is already registered.`,
      });
    }

    return value;
  };
};

module.exports = { isUniqueCategoryName };
