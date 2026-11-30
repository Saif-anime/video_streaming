const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const isAuthenticated = require('../middleware/isAuth');
const {
    createVideo,
    getAllVideos,
    getVideoById,
    toggleLikeVideo,
    addComment,
    updateComment,
    createPlaylist,
    toggleVideoInPlaylist,
    getUserPlaylists
} = require('../Controllers/videoController');

// Ensure local folders exist
if (!fs.existsSync('image')) fs.mkdirSync('image');
if (!fs.existsSync('video')) fs.mkdirSync('video');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, file.fieldname === 'image' ? 'image/' : 'video/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_'));
    }
});

const upload = multer({ storage });

// Upload Route (Matches POST /api/videos/upload)
router.post(
    '/upload',
    isAuthenticated,
    upload.fields([
        { name: 'image', maxCount: 1 },
        { name: 'video', maxCount: 1 }
    ]),
    createVideo
);

// Public Routes
router.get('/', getAllVideos);
router.get('/:id', getVideoById);

// Protected Routes
router.post('/:id/like', isAuthenticated, toggleLikeVideo);
router.post('/:id/comment', isAuthenticated, addComment);
router.put('/:id/comment/:commentId', isAuthenticated, updateComment);

// Playlist Routes
router.post('/playlist/create', isAuthenticated, createPlaylist);
router.post('/playlist/toggle-video', isAuthenticated, toggleVideoInPlaylist);
router.get('/playlist/my-playlists', isAuthenticated, getUserPlaylists);

module.exports = router;
