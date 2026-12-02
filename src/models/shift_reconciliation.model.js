module.exports = (sequelize, DataTypes) => {
  const ShiftReconciliation = sequelize.define(
    "ShiftReconciliation",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      shift_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      payment_method_code: {
        type: DataTypes.STRING(10),
        allowNull: false,
      },
      system_calculated_amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      physical_reported_amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      discrepancy: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      adjustment_reason: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
    },
    {
      tableName: "shift_reconciliations",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );

  ShiftReconciliation.associate = (models) => {
    ShiftReconciliation.belongsTo(models.Shift, { foreignKey: "shift_id", as: "shift" });
  };

  return ShiftReconciliation;
};
