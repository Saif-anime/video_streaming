const mongoose = require('mongoose');
const { Schema } = mongoose;

const userSchema = new Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    },
    // Jin logon ne is user/channel ko subscribe kiya hai
    subscribers: [{
        type: Schema.Types.ObjectId,
        ref: 'User'
    }],
    // Jin channels ko is user ne subscribe kiya hai
    subscribedTo: [{
        type: Schema.Types.ObjectId,
        ref: 'User'
    }]
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
module.exports = User;
