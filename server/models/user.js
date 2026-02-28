import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, "Please add a username"],
        unique: true,
        trim: true,
        maxLength:[20, "username cannot be more than 20 characters"]
    },
    password: {
        type: String,
        required: [true, "Please add a password"],
        minlength: [6, "Password must be at least 6 characters"],
        select: false
    },
    avatar: {
        type: String,
        default: "https://ui-avatars.com/api/?name=User&background=random"
    }
}, {
    timestamps: true
})

const User = mongoose.model('User', userSchema)
export default User