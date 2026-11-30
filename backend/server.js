const express = require('express');
const app = express();
const path = require('path');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();

const port = process.env.PORT || 5000;
const session = require('express-session');
const authRoutes = require('./routes/Auth');
const VideoRoutes = require('./routes/videoRoute');

require('./db');

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        // Allow server-to-server and local requests without an Origin header.
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new Error('Origin is not allowed by CORS'));
    },
    credentials: true
}));

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static folders for images and videos
app.use('/image', express.static(path.join(__dirname, 'image')));
app.use('/video', express.static(path.join(__dirname, 'video')));

app.use(session({
    secret: process.env.SESSION_SECRET || 'video_streaming_secret_key_98765',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        maxAge: 1000 * 60 * 60 * 24 // 1 din
    }
}));

// Routes (Frontend videoSlice.js ke saath match karne ke liye '/api/videos' rakha hai)
app.use('/api/auth', authRoutes);
app.use('/api/videos', VideoRoutes);

app.get("/", (req, res) => {
    res.status(200).json("this is server 5000");
});

app.listen(port, () => {
    console.log(`this server running ${port}`);
});
