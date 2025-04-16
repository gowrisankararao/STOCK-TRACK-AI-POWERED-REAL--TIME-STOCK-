const express = require('express');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const db = require('./db');
const { Server } = require('socket.io');
const http = require('http');  
const axios = require('axios'); 
const dotenv = require('dotenv');
const { HfInference } = require('@huggingface/inference'); // ✅ Ensure proper import
const messageRoutes = require('./routes/messageRoutes');
const aboutRoutes = require('./routes/aboutRoutes');
const client = new HfInference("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"); // ✅ No error should occur now
const predictRoutes = require('./routes/predictRoutes');


dotenv.config(); 

const app = express();  
const server = http.createServer(app);  
const io = new Server(server);

const JWT_SECRET = 'your_jwt_secret';  
const API_KEY = process.env.API_KEY;  

app.set('view engine', 'ejs');
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static('public'));



// Middleware for checking authentication
function isAuthenticated(req, res, next) {
    const token = req.cookies.token;
    if (!token) return res.redirect('/login');
    try {
        const user = jwt.verify(token, JWT_SECRET);
        req.user = user;
        next();
    } catch {
        res.redirect('/login');
    }
}

// ✅ Admin Middleware
function isAdmin(req, res, next) {
    if (req.user && req.user.role === 'admin') {
        return next();
    }
    res.redirect('/home'); // Redirect non-admin users
}

// Routes
app.get('/', (req, res) => {
    res.redirect('/login');
});

app.get('/home', isAuthenticated, (req, res) => {
    res.render('home', { user: req.user });
});

app.get('/register', (req, res) => {
    res.render('register');
});
app.get('/start', (req, res) => {
    res.render('start'); // Ensure you have a 'start.ejs' file inside the 'views' folder
});


app.post('/register', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.render('error', { message: 'All fields are required' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        console.log("Hashed Password:", hashedPassword);

        db.query('SELECT COUNT(*) AS userCount FROM users', (err, results) => {
            if (err) {
                console.error("Database error:", err);
                return res.render('error', { message: 'Database error' });
            }

            const userCount = results[0].userCount;
            const role = userCount === 0 ? 'admin' : 'user';

            db.query(
                'INSERT INTO users (username, password) VALUES (?, ?)', 
                [username, hashedPassword], 
                (err) => {
                    if (err) return res.render('error', { message: 'User registration failed' });
                    res.redirect('/login');
                }
            );
            
        });
    } catch (error) {
        console.error("Server error:", error);
        res.render('error', { message: 'Something went wrong' });
    }
});


app.get('/login', (req, res) => {
    res.render('login');
});
app.use('/', messageRoutes);
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    db.query('SELECT * FROM users WHERE username = ?', [username], async (err, results) => {
        if (err || results.length === 0 || !(await bcrypt.compare(password, results[0].password))) {
            return res.render('error', { message: 'Invalid credentials' });
        }
        const token = jwt.sign(
            { id: results[0].id, username: results[0].username, role: results[0].role }, 
            JWT_SECRET, 
            { expiresIn: '1h' }
        );
        res.cookie('token', token);
        res.redirect('/home');
    });
});

app.get('/dashboard', isAuthenticated, (req, res) => {
    res.render('dashboard', { user: req.user });
});

app.get('/logout', (req, res) => {
    res.clearCookie('token');
    res.redirect('/login');
});
app.use('/', predictRoutes);
// ✅ Admin Panel Route
app.get('/admin', isAuthenticated, isAdmin, (req, res) => {
    db.query('SELECT id, username, role FROM users', (err, results) => {
        if (err) return res.render('error', { message: 'Database error' });

        res.render('admin', { users: results, admin: req.user });
    });
});

// Error page
app.get('/error', (req, res) => {
    res.render('error', { message: 'Something went wrong' });
});

// Endpoint for stock data
app.get('/api/stock/:symbol', async (req, res) => {
    const symbol = req.params.symbol;
    try {
        const response = await axios.get(
            `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${API_KEY}`
        );

        if (!response.data || !response.data['Time Series (Daily)']) {
            return res.status(404).json({ error: 'No stock data available' });
        }

        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch stock data' });
    }
});

// WebSocket connection
io.on('connection', (socket) => {
    console.log('New client connected');
    socket.on('disconnect', () => {
        console.log('Client disconnected');
    });
});

// Chat Route
app.get('/chat', isAuthenticated, (req, res) => {
    res.render('chat', { user: req.user, userInput: '', botReply: '' });
});

app.post('/chat', async (req, res) => {
    const userInput = req.body.userInput;

    try {
        const chatCompletion = await client.chatCompletion({
            model: "Qwen/Qwen2.5-72B-Instruct",
            messages: [{ role: "user", content: userInput }],
            provider: "hyperbolic",
            max_tokens: 500,
        });

        // ✅ Fix: Extract only the content text
        const botReply = chatCompletion.choices[0]?.message?.content || "No response from AI.";

        res.render('chat', { userInput, botReply });
    } catch (error) {
        console.error("AI Error:", error);
        res.render('chat', { userInput, botReply: "Error fetching AI response." });
    }
});
app.use(aboutRoutes);
// Start the server
server.listen(3000, () => {
    console.log('Server is running on http://localhost:3000');
});
