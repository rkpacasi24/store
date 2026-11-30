//   npm run user:create -- --name "Romina" --email admin@tienda.com --password "password" --role ADMIN
const { parseArgs } = require('util');
const { sequelize } = require('../models');
const { createUserSchema } = require('../schemas/user.schema');
const UserService = require('../services/user.service');
const { ROLE_SELLER } = require('../constants/roles');

const { values } = parseArgs({
    options: {
        name: { type: 'string' },
        email: { type: 'string' },
        password: { type: 'string' },
        role: { type: 'string', default: ROLE_SELLER },
    },
});

(async () => {
    try {
        const { error, value } = createUserSchema.validate(values, { abortEarly: false });
        if (error) throw new Error(error.details.map(detail => detail.message).join('; '));

        const user = await UserService.createUser(value);
        console.log(`User created: ${user.email} (${user.role})`);
    } catch (err) {
        console.error('Could not create the user:', err.message);
        process.exitCode = 1;
    } finally {
        await sequelize.close();
    }
})();
