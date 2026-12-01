const paymentMethodDecorator = (method) => ({
  code: method.code,
  name: method.name,
});

module.exports = paymentMethodDecorator;
