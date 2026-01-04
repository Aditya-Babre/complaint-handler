import { Router } from 'express';
import { upload } from '../middleware/multer.middleware.js';
import { verifyJwt } from '../middleware/auth.middleware.js';
import {
    registerUser,
    userLogin,
    userLogout,
    getCurrentUser,
    refreshAccessToken,
    changePassword,
    updateAvatar
} from '../controllers/user.controller.js';

const router = Router();

router.post('/register', upload.single('avatar'), registerUser);
router.post('/login', userLogin);
router.post('/logout', verifyJwt, userLogout);
router.post('/refresh-token', refreshAccessToken);
router.put("/change-password", verifyJwt, changePassword);
router.put("/update-avatar", verifyJwt, upload.single("avatar"), updateAvatar);
router.get("/me", verifyJwt, getCurrentUser);

export default router;
