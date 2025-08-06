const express = require("express");
const cors = require("cors");
const config = require("./config/config");

const routes = require("./routes/index.routes");

class Server {
  constructor() {
    this.app = express();
    this.port = config.PORT_BE || "3000";
    this.apiPaths = {
      index: "/api",
    };

    this.dbConnection();
    this.middlewares();
    this.routes();
  }

  async dbConnection() {
    try {
      console.log("Connected database");
    } catch (error) {
      console.error("Error:", error);
    }
  }

  middlewares() {
    this.app.use(cors());
    this.app.use(express.json());
  }

  routes() {
    this.app.use(this.apiPaths.index, routes);
  }

  listen() {
    this.app.listen(this.port, () => {
      console.log(`Server running on port ${this.port}`);
    });
  }
}

module.exports = Server;
