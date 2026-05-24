const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const errorMiddleware = require('./middleware/error.middleware');
const routes = require('./routes');

const app = express();

// ==========================================
// CORS - CONFIGURATION SIMPLE ET PERMISSIVE
// ==========================================
app.use(cors({
    origin: '*',  // Autorise TOUTES les origines
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
    credentials: false
}));

// Ou version plus simple :
// app.use(cors());
// app.options('*', cors());

app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    crossOriginEmbedderPolicy: false
}));

app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(__dirname, '..', 'storage', 'uploads')));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Middleware CORS supplémentaire pour les preflight
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept, Origin');
    if (req.method === 'OPTIONS') {
        return res.status(200).json({});
    }
    next();
});

app.use('/api', routes);

app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Route non trouvée' });
});

app.use(errorMiddleware);

module.exports = app;
