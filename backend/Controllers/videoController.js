const Video = require('../Modal/VideoStreaming');
const Comment = require('../Modal/CommentSchema');
const Playlist = require('../Modal/PlaylistSchema');

// 1. Upload Video
const cloudinary = require('cloudinary').v2;
const fs = require('fs');

// Cloudinary config (Agar .env mein keys hain toh hi set hongi)
if (process.env.CLOUDINARY_CLOUD_NAME) {
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET
    });
}

const createVideo = async (req, res) => {
    try {
        const { title, desc } = req.body;
        if (!title || !title.trim()) {
            return res.status(400).json({ success: false, message: 'Video title is required' });
        }

const imageFile = req.files?.image?.[0];
const videoFile = req.files?.video?.[0];


        if (!imageFile || !videoFile) {
            return res.status(400).json({ success: false, message: 'Both image and video files are required' });
        }

        let imageLink = '';
        let videoLink = '';

        // CHECK: Agar Cloudinary configured hai (Vercel/Production ke liye)
        if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY) {
            const imgUpload = await cloudinary.uploader.upload(imageFile.path, {
                folder: 'stream_app_images'
            });
            const vidUpload = await cloudinary.uploader.upload(videoFile.path, {
                resource_type: 'video',
                folder: 'stream_app_videos'
            });

            imageLink = imgUpload.secure_url;
            videoLink = vidUpload.secure_url;

            // Temp local files delete karein
            if (fs.existsSync(imageFile.path)) fs.unlinkSync(imageFile.path);
            if (fs.existsSync(videoFile.path)) fs.unlinkSync(videoFile.path);

        } else {
            // FALLBACK: Local PC ke liye (Bina Cloudinary keys ke chalega)
            const baseUrl = `${req.protocol}://${req.get('host')}`;
            const cleanImageDest = imageFile.destination.replace(/^\/+|\/+$/g, '');
            const cleanVideoDest = videoFile.destination.replace(/^\/+|\/+$/g, '');

            imageLink = `${baseUrl}/${cleanImageDest}/${imageFile.filename}`;
            videoLink = `${baseUrl}/${cleanVideoDest}/${videoFile.filename}`;
        }

        const newVideo = new Video({
            title: title.trim(),
            desc: desc ? desc.trim() : '',
            imageLink,
            videoLink,
            userId: req.session?.userId
        });

        await newVideo.save();

        return res.status(201).json({
            success: true,
            message: 'Video uploaded successfully',
            video: newVideo
        });

    } catch (error) {
        console.error('Create Video Error:', error.message);
        return res.status(500).json({ success: false, message: 'Server error while uploading video' });
    }
};


// 2. Get All Videos (Homepage ke liye - Public)
const getAllVideos = async (req, res) => {
    try {
        const videos = await Video.find()
            .populate('userId', 'username email subscribers')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, count: videos.length, videos });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error while fetching videos' });
    }
};

// 3. Get Single Video + Comments + Related Videos (VideoPage ke liye - Public)
const getVideoById = async (req, res) => {
    try {
        const { id } = req.params;
        const video = await Video.findByIdAndUpdate(
            id,
            { $inc: { views: 1 } }, // View count +1 karein
            { new: true }
        ).populate('userId', 'username email subscribers');

        if (!video) return res.status(404).json({ success: false, message: 'Video not found' });

        const comments = await Comment.find({ videoId: id })
            .populate('userId', 'username')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, video, comments });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching video details' });
    }
};

// 4. Like / Unlike Video (Protected)
const toggleLikeVideo = async (req, res) => {
    try {
        const video = await Video.findById(req.params.id);
        if (!video) return res.status(404).json({ success: false, message: 'Video not found' });

        const userId = req.session.userId;
        const isLiked = video.likes.includes(userId);

        if (isLiked) {
            video.likes.pull(userId);
        } else {
            video.likes.push(userId);
        }

        await video.save();
        res.status(200).json({ success: true, isLiked: !isLiked, likesCount: video.likes.length });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error toggling like' });
    }
};

// 5. Add Comment (Protected)
const addComment = async (req, res) => {
    try {
        const { text } = req.body;
        if (!text || !text.trim()) {
            return res.status(400).json({ success: false, message: 'Comment text is required' });
        }

        const newComment = new Comment({
            videoId: req.params.id,
            userId: req.session.userId,
            text: text.trim()
        });

        await newComment.save();
        const populatedComment = await newComment.populate('userId', 'username');

        res.status(201).json({ success: true, comment: populatedComment });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error adding comment' });
    }
};

// Edit a comment only when it belongs to the signed-in user.
const updateComment = async (req, res) => {
    try {
        const { text } = req.body;
        if (!text || !text.trim()) {
            return res.status(400).json({ success: false, message: 'Comment text is required' });
        }

        const comment = await Comment.findOne({
            _id: req.params.commentId,
            videoId: req.params.id,
            userId: req.session.userId
        });
        if (!comment) {
            return res.status(404).json({ success: false, message: 'Comment not found or not yours to edit' });
        }

        comment.text = text.trim();
        await comment.save();
        const populatedComment = await comment.populate('userId', 'username');
        return res.status(200).json({ success: true, message: 'Comment updated', comment: populatedComment });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Error updating comment' });
    }
};

// 6. Create Playlist (Protected)
const createPlaylist = async (req, res) => {
    try {
        const { name, videoId } = req.body;
        if (!name || !name.trim()) {
            return res.status(400).json({ success: false, message: 'Playlist name is required' });
        }

        const playlist = new Playlist({
            name: name.trim(),
            userId: req.session.userId,
            videos: videoId ? [videoId] : []
        });

        await playlist.save();
        res.status(201).json({ success: true, playlist });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error creating playlist' });
    }
};

// 7. Add/Remove Video in Playlist (Protected)
const toggleVideoInPlaylist = async (req, res) => {
    try {
        const { playlistId, videoId } = req.body;
        const playlist = await Playlist.findOne({ _id: playlistId, userId: req.session.userId });

        if (!playlist) return res.status(404).json({ success: false, message: 'Playlist not found' });

        const exists = playlist.videos.includes(videoId);
        if (exists) {
            playlist.videos.pull(videoId);
        } else {
            playlist.videos.push(videoId);
        }

        await playlist.save();
        res.status(200).json({ success: true, message: exists ? 'Removed from playlist' : 'Added to playlist', playlist });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error updating playlist' });
    }
};

// 8. Get Logged-in User's Playlists (Protected)
const getUserPlaylists = async (req, res) => {
    try {
        const playlists = await Playlist.find({ userId: req.session.userId }).populate('videos');
        res.status(200).json({ success: true, playlists });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching playlists' });
    }
};

module.exports = {
    createVideo,
    getAllVideos,
    getVideoById,
    toggleLikeVideo,
    addComment,
    updateComment,
    createPlaylist,
    toggleVideoInPlaylist,
    getUserPlaylists
};
