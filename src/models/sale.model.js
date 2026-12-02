const { SALE_STATUSES, SALE_STATUS_VALID } = require("../constants/sales");

module.exports = (sequelize, DataTypes) => {
  const Sale = sequelize.define(
    "Sale",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      shift_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      payment_method_code: {
        type: DataTypes.STRING(10),
        allowNull: false,
      },
      payment_reference: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      total_amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },
      status: {
        type: DataTypes.ENUM(...SALE_STATUSES),
        allowNull: false,
        defaultValue: SALE_STATUS_VALID,
      },
      reason_voided: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
    },
    {
      tableName: "sales",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  Sale.associate = (models) => {
    Sale.belongsTo(models.Shift, { foreignKey: "shift_id", as: "shift" });
    Sale.belongsTo(models.User, { foreignKey: "user_id", as: "user" });
    Sale.belongsTo(models.PaymentMethod, { foreignKey: "payment_method_code", as: "paymentMethod" });
    Sale.hasMany(models.SaleItem, { foreignKey: "sale_id", as: "items" });
    Sale.hasOne(models.SaleVoid, { foreignKey: "sale_id", as: "saleVoid" });
  };

  return Sale;
};
