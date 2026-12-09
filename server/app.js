const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const path = require('path');
const { notFound, errorHandler } = require('./middlewares/error-handler');
const productRoutes = require('./routes/product-routes');
const orderRoutes = require('./routes/order-routes');
const reportRoutes = require('./routes/report-routes');

const app = express();

app.use(morgan('dev'));

// Bai 2.4 - CORS: chi FE o http://localhost:5173 duoc goi API.
// origin dang mang: origin khong nam trong mang thi khong co header Access-Control-Allow-Origin.
app.use(cors({ origin: ['http://localhost:5173'] }));

app.use(express.json());

// Bai 2.3 - GET /uploads/<ten file> tra file trong server/uploads/, khong can token.
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/products', productRoutes);
app.use('/orders', orderRoutes);
app.use('/reports', reportRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
