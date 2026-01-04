import { User } from "../models/user.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import jwt from 'jsonwebtoken';

const generateAccessAndRefreshToken = async function (user) {
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });
    return { accessToken, refreshToken };
};

const registerUser = asyncHandler(async (req, res) => {
  const { fullname, username, email, password, role = "Student", passkey } = req.body;

  if ([fullname, username, email, password].some(field => !field || field.trim() === "")) {
    return res.status(400).json({ message: "All fields are required." });
  }

  const isFound = await User.findOne({
    $or: [{ username }, { email }]
  });
  if (isFound) {
    return res.status(409).json({ message: "Username or email already exists." });
  }

  let assignedRole = "Student"; 

  if (role === "Admin") {
    if (passkey === process.env.ADMIN_PASSKEY) {
      assignedRole = "Admin";
    } else {
      assignedRole = "Student";
    }
  }

  // Upload avatar to cloudinary if provided
  const avatarLocalPath = req.file?.path;
  const avatar = await uploadOnCloudinary(avatarLocalPath);

  // Create user with assigned role
  const user = await User.create({
    fullname,
    email: email.toLowerCase(),
    username: username.toLowerCase(),
    password,
    avatar: avatar?.url || "",
    role: assignedRole,
  });

  // Retrieve user without sensitive fields
  const createdUser = await User.findById(user?._id).select("-password -refreshToken");
  if (!createdUser) {
    return res.status(500).json({ message: "Error while registering user in db." });
  }

  return res.status(201).json({
    status: 201,
    createdUser,
    message: "User registered successfully.",
    assignedRole,
  });
});


const userLogin = asyncHandler(async (req, res) => {
    const { username, password } = req.body;

    if (
        [username, password].some(field => !field || field.trim() === "")
    ) {
        return res.status(400).json({ message: "All fields are required" });
    }

    const user = await User.findOne({ username });
    if (!user) {
        return res.status(404).json({ message: "User not found." });
    }

    const isMatch = await user.isPasswordCorrect(password);
    if (!isMatch) {
        return res.status(401).json({ message: "Incorrect password" });
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user);

    const options = {
        httpOnly: true,
        secure: false, 
    };

    const LoggedInUser = await User.findById(user._id).select("-password -refreshToken");

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json({
            status: 200,
            LoggedInUser,
            message: "User logged in successfully.",
        });
});

const userLogout = asyncHandler(async (req, res) => {
    const user = await User.findByIdAndUpdate(
        req.user?._id,
        { 
            $set: { refreshToken: undefined } 
        },
        { new: true }   
    );

    const options = {
        httpOnly: true,
        secure: false,
    };

    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json({
            message: `${user.username} logged out successfully.`
        });
});

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies?.refreshToken;
    if (!incomingRefreshToken) {
        return res.status(401).json({ message: "Unauthorized: Refresh token missing" });
    }

    const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET);
    const user = await User.findById(decodedToken?._id);

    if (!user) {
        return res.status(401).json({ message: "Invalid refresh token." });
    }

    if (incomingRefreshToken !== user.refreshToken) {
        return res.status(401).json({ message: "Refresh token is expired or used." });
    }

    const options = {
        httpOnly: true,
        secure: false,
    };

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user);

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json({
            message: "Tokens refreshed successfully"
        });
});

const changePassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);

    const isMatch = await user.isPasswordCorrect(oldPassword)
    if (!isMatch) return res.status(400).json({ message: "Old password is incorrect." });

    user.password = newPassword;
    await user.save({validateBeforeSave: false});
    res.status(200).json({ message: "Password changed successfully." });
});

const updateAvatar = asyncHandler(async (req, res) => {
    const avatarLocalPath = req.file?.path;
    const avatar = await uploadOnCloudinary(avatarLocalPath);

    const user = await User.findByIdAndUpdate(
        req.user._id,
        { 
            avatar: avatar?.url || "" 
        },
        { new: true }
    ).select("-password -refreshToken");

    res.status(200).json({ message: "Avatar updated successfully.", user });
});

const getCurrentUser = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select("-password -refreshToken");
    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ user });
});

export {
    registerUser,
    userLogin,
    userLogout,
    refreshAccessToken,
    changePassword,
    updateAvatar,
    getCurrentUser,
};
