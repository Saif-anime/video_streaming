const User = require('../Modal/UserSchema');
const bcrypt = require('bcrypt');

// Register
const register = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ success: false, message: 'User already exists with this email' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user = new User({ username, email, password: hashedPassword });
        await user.save();

        res.status(201).json({ success: true, message: 'User registered successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error during registration' });
    }
};

// Login
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Invalid credentials' });
        }

        req.session.userId = user._id;
        req.session.user = {
            id: user._id,
            username: user.username,
            email: user.email
        };

        res.status(200).json({ success: true, message: 'Logged in successfully', user: req.session.user });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error during login' });
    }
};

// Logout
const logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) return res.status(500).json({ success: false, message: 'Could not log out' });
        res.clearCookie('connect.sid');
        res.status(200).json({ success: true, message: 'Logged out successfully' });
    });
};

// Check Logged-In User (Redux Persist/Refresh ke liye)
const getMe = async (req, res) => {
    try {
        if (!req.session?.userId) {
            return res.status(401).json({ success: false, message: 'Not logged in' });
        }
        const user = await User.findById(req.session.userId).select('-password');
        res.status(200).json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Subscribe / Unsubscribe Channel
const toggleSubscribe = async (req, res) => {
    try {
        const channelId = req.params.channelId;
        const currentUserId = req.session.userId;

        if (channelId === currentUserId.toString()) {
            return res.status(400).json({ success: false, message: 'You cannot subscribe to yourself' });
        }

        const channelUser = await User.findById(channelId);
        const currentUser = await User.findById(currentUserId);

        if (!channelUser) return res.status(404).json({ success: false, message: 'Channel not found' });

        const isSubscribed = channelUser.subscribers.includes(currentUserId);

        if (isSubscribed) {
            // Unsubscribe
            channelUser.subscribers.pull(currentUserId);
            currentUser.subscribedTo.pull(channelId);
        } else {
            // Subscribe
            channelUser.subscribers.push(currentUserId);
            currentUser.subscribedTo.push(channelId);
        }

        await channelUser.save();
        await currentUser.save();

        res.status(200).json({
            success: true,
            isSubscribed: !isSubscribed,
            subscribersCount: channelUser.subscribers.length
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error toggling subscription' });
    }
};

module.exports = { register, login, logout, getMe, toggleSubscribe };
