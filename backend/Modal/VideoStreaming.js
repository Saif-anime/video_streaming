const mongoose = require('mongoose');
const { Schema } = mongoose;

const videoSchema = new Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    imageLink: {
        type: String,
        required: true
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    videoLink: {
        type: String,
        required: true
    },
    desc: {
        type: String,
        default: ''
    },
    likes: [{
        type: Schema.Types.ObjectId,
        ref: 'User'
    }],
    views: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

const Video = mongoose.model('Video', videoSchema);
module.exports = Video;
