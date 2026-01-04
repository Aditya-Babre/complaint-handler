import mongoose from "mongoose";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const userSchema = new mongoose.Schema(
    {
        fullname: {
            type: String, 
            required: true, 
            trim: true 
        },
        username: { 
            type: String, 
            required: true, 
            lowercase: true, 
            unique: true, 
            trim: true 
        },
        email: { 
            type: String, 
            required: true, 
            lowercase: true, 
            unique: true 
        },
        password: { 
            type: String, 
            required: true, 
            trim: true 
        },
        avatar: { 
            type: String 
        },
        role: { 
            type: String, 
            enum: ["Admin", "Student"], 
            default: "Student", 
            required: true 
        },
        complaints: [
            { 
                type: mongoose.Schema.Types.ObjectId, 
                ref: 'Complaint' 
            }
        ],
        refreshToken: { 
            type: String 
        }
    }, { timestamps: true }
);

userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();
    this.password = await bcrypt.hash(this.password, 8);
    next();
});

userSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password, this.password);
};

userSchema.methods.generateAccessToken = function () {
    return jwt.sign(
        { 
            _id: this._id, 
            username: this.username, 
            role: this.role 
        },
        process.env.ACCESS_TOKEN_SECRET,
        { 
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY 
        }
    );
};

userSchema.methods.generateRefreshToken = function () {
    return jwt.sign(
        { 
            _id: this._id 
        },
        process.env.REFRESH_TOKEN_SECRET,
        { 
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY 
        }
    );
};

export const User = mongoose.model("User", userSchema);
