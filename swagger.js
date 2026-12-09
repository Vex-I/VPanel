import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "VPanel API",
      version: "1.0.0",
      description: "API documentation for VPanel, an all-purpose CMS.",
    },
    servers: [
      {
        url: "/", // relative: works on localhost and on the deployed host.
      },
    ],
  },
  apis: ["./routes/*.js"], 
};

const specs = swaggerJsdoc(options);

export { swaggerUi, specs };
