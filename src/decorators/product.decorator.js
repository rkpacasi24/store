const productDecorator = (product) => {
  const decorated = {
    id: product.id,
    name: product.name,
    description: product.description,
    price: product.price,
    product_type: product.product_type,
    status: product.status,
  };

  return decorated;
};

module.exports = productDecorator;
