const productDecorator = (product) => {
  const decorated = {
    id: product.id,
    name: product.name,
    base_price: product.base_price === null ? null : Number(product.base_price),
    price: product.price === null ? null : Number(product.price),
    stock: product.stock,
    category_id: product.category_id,
  };

  return decorated;
};

module.exports = productDecorator;
