const isAuthenticated = (req, res, next) => {
    if (req.session && req.session.userId) {
        return next(); // User logged in hai, aage jaane dein
    }
    return res.status(401).json({ 
        success: false, 
        message: 'Unauthorized! Please log in first.' 
    });
};

module.exports = isAuthenticated;