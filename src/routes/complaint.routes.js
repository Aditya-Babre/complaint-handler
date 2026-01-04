import { Router } from "express";
import { verifyJwt, authorizeRoles } from "../middleware/auth.middleware.js";
import {
  createComplaint,
  getStudentComplaints,
  getAllComplaints,
  updateComplaintStatus,
  getComplaintStats
} from "../controllers/complaint.controller.js";

const router = Router();

// Dashboard stats (for both admin and student)
router.get("/stats", verifyJwt, getComplaintStats);

// Student routes
router.post("/student/create", verifyJwt, authorizeRoles("Student"), createComplaint);
router.get("/student/my-complaints", verifyJwt, authorizeRoles("Student"), getStudentComplaints);

// Admin routes
router.get("/admin/all", verifyJwt, authorizeRoles("Admin"), getAllComplaints);
router.put("/admin/update/:complaintId", verifyJwt, authorizeRoles("Admin"), updateComplaintStatus);

export default router;
