const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

//middle ware
app.use(cors());
app.use(express.json());

//Test route
app.get('/', (req, res) =>{
    res.send('Expense Tracker API is running');
});

const expenseRoutes = require('./routes/expenses');
app.use('/api/expenses', expenseRoutes);

const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
    .then(() =>{
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log('MongoDB connected');
        });
    })
    .catch((err) => console.log('MongoDB connection error:', err));