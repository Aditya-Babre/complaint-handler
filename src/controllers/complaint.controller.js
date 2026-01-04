import { Complaint } from "../models/complaint.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import { getTitleAndCategoryFromGemini } from "../geminiApi/api.js";

const createComplaint = asyncHandler(async (req, res) => {
    const { description } = req.body;
    const studentId = req.user._id;

    if (!description) {
        return res.status(400).json({ message: "Description is required" });
    }

    let title, category;
    try {
        const result = await getTitleAndCategoryFromGemini(description);
        title = result.title;
        category = result.category;
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }

    const complaint = await Complaint.create({
        student: studentId,
        title,
        category,
        description
    });

    res.status(200).json({ message: "Complaint created successfully", complaint });
});

// Student fetches all own complaints
const getStudentComplaints = asyncHandler(async (req, res) => {
    const complaints = await Complaint.find({ student: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ complaints });
});

// Admin fetches all complaints 
const getAllComplaints = asyncHandler(async (req, res) => {
    const { category, status } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (status) filter.status = status;

    const complaints = await Complaint.find(filter)
        .populate("student", "username")
        .sort({ createdAt: -1 });

    res.status(200).json({ complaints });
});

// Admin updates complaint status
const updateComplaintStatus = asyncHandler(async (req, res) => {
    const { complaintId } = req.params;
    const { status, action } = req.body;

    const updateFields = { status };
    if (action) updateFields.action = action;
    if (status === "Rejected" || status === "Fulfilled") {
        updateFields.closedDate = new Date();
    }

    const complaint = await Complaint.findByIdAndUpdate(
        complaintId,
        { 
            $set: updateFields 
        },
        { new: true }
    );

    if (!complaint) {
        return res.status(404).json({ message: "Complaint not found." });
    }

    res.status(200).json({ message: "Complaint updated", complaint });
});

// Dashboard stats for both student and admin
const getComplaintStats = asyncHandler(async (req, res) => {
    let filter = {};
    if (req.user.role === "Student") {
        filter.student = req.user._id;
    }
    const [pending, fulfilled, rejected] = await Promise.all([
        Complaint.countDocuments({ ...filter, status: "Pending" }),
        Complaint.countDocuments({ ...filter, status: "Fulfilled" }),
        Complaint.countDocuments({ ...filter, status: "Rejected" }),
    ]);
    res.status(200).json({ pending, fulfilled, rejected });
});

export {
    createComplaint,
    getStudentComplaints,
    getAllComplaints,
    updateComplaintStatus,
    getComplaintStats
};
