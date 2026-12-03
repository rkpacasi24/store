const categoryDecorator = (category) => {
  const decorated = {
    id: category.id,
    name: category.name,
  };
  return decorated;
};

module.exports = categoryDecorator;
