const express = require('express');
const router = express.Router();
const isAuthenticated = require('../middleware/isAuth');
const { register, login, logout, getMe, toggleSubscribe } = require('../Controllers/Authenticate');

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', getMe);
router.post('/subscribe/:channelId', isAuthenticated, toggleSubscribe);

module.exports = router;
