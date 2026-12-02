module.exports = (sequelize, DataTypes) => {
  const SaleVoid = sequelize.define(
    "SaleVoid",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      sale_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      voided_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      outside_shift: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      voided_at: {
        // DATE(3): a void and a close in the same second must still be ordered.
        type: DataTypes.DATE(3),
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: "sale_voids",
      timestamps: false,
    }
  );

  SaleVoid.associate = (models) => {
    SaleVoid.belongsTo(models.Sale, { foreignKey: "sale_id", as: "sale" });
    SaleVoid.belongsTo(models.User, { foreignKey: "voided_by", as: "voidedBy" });
    SaleVoid.hasOne(models.ShiftExpense, { foreignKey: "sale_void_id", as: "refundExpense" });
  };

  return SaleVoid;
};
