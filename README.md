# Store API

API REST para gestionar una tienda: empresas, categorías, productos y ventas. Está hecha con **Node.js, Express 5, Sequelize y MySQL**.

> 🚧 **Proyecto en desarrollo.** Ya están implementados los módulos de empresas, categorías y productos. Los de usuarios (con autenticación JWT) y ventas tienen su modelo de datos y se están implementando.

## Tecnologías

- **Node.js** + **Express 5**
- **Sequelize** (ORM) + **MySQL**
- **Joi** para validar los datos de entrada
- Migraciones SQL propias con un script de ejecución

## Arquitectura

```
src/
├── config/        # configuración leída de variables de entorno
├── controllers/   # lógica de cada endpoint
├── decorators/    # dan forma a la respuesta que devuelve la API
├── db/            # conexión, migraciones SQL y seeders
├── models/        # modelos de Sequelize y sus relaciones
├── routes/        # rutas de cada módulo
├── utils/         # validaciones y manejo de errores
├── server.js      # servidor Express
└── index.js       # punto de entrada
```

Cada módulo sigue el mismo flujo: **ruta → controlador → modelo**. Los **decoradores** controlan qué datos se devuelven al cliente y los **utils** centralizan las validaciones y los errores.

## Endpoints

Todas las rutas empiezan con `/api`.

| Módulo | Método | Ruta | Descripción |
|---|---|---|---|
| Empresas | `GET` | `/company` | Listar empresas |
| | `POST` | `/company` | Crear una empresa |
| | `GET` | `/company/:id` | Ver una empresa |
| | `PUT` | `/company/:id` | Editar una empresa |
| | `DELETE` | `/company/:id` | Eliminar una empresa |
| Categorías | `GET` `POST` | `/category` | Listar y crear |
| | `GET` `PUT` `DELETE` | `/category/:id` | Ver, editar y eliminar |
| Productos | `GET` `POST` | `/product` | Listar y crear |
| | `GET` `PUT` `DELETE` | `/product/:id` | Ver, editar y eliminar |

## Cómo ejecutarlo

Requisitos: **Node.js 18 o superior** y **MySQL**.

```bash
git clone https://github.com/rkpacasi24/store.git
cd store
npm install

cp .env.example .env    # completa los datos de tu base de datos
npm run migrate         # crea las tablas
npm run dev             # http://localhost:3000/api
```

## Próximos pasos

- [ ] Registro e inicio de sesión de usuarios con JWT
- [ ] Módulo de ventas
- [ ] Pruebas automatizadas
- [ ] Frontend en React

---

Hecho por **Romina Pacasi** · [github.com/rkpacasi24](https://github.com/rkpacasi24)
