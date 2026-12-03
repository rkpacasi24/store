const companyDecorator = (company) => {
  const decorated = {
    id: company.id,
    name: company.name,
  };
  return decorated;
};

module.exports = companyDecorator;
