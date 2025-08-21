// ❗ Entry Express: mount routes + swagger + error handler
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');
const fs = require('fs');
const path = require('path');
const passport = require('passport');
const { initGooglePassport } = require('./controllers/auth.controller'); // 🧠 strategy init di controller
const routes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Passport init (Google OAuth)
app.use(passport.initialize());
initGooglePassport(passport);

// Swagger UI
const docsPath = path.join(__dirname, '..', '..', 'docs', 'openapi.yaml');
const YAML = require('yaml');
const file = fs.readFileSync(docsPath, 'utf8');
const swaggerDocument = YAML.parse(file);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Routes
app.use(routes);

// Error handler (❗ SATU pintu)
app.use(errorHandler);

module.exports = app;
