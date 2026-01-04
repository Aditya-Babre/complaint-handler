import mongoose from "mongoose";

const complaintSchema = new mongoose.Schema(
    {
        title: { 
            type: String, 
            required: true 
        },
        category: { 
            type: String, 
            enum: ["security", "academic", "infrastructure", "cleaning", "other"], 
            required: true 
        },
        student: { 
            type: mongoose.Schema.Types.ObjectId, 
            ref: 'User', 
            required: true 
        },
        status: { 
            type: String, 
            enum: ["Pending", "Rejected", "Fulfilled"], 
            default: "Pending", 
            required: true 
        },
        registerDate: { 
            type: Date, 
            default: Date.now, 
            required: true 
        },
        closedDate: { 
            type: Date
        },
        action: { 
            type: String 
        }, 
        description: { 
            type: String, 
            required: true 
        }
    }, { timestamps: true }
);

export const Complaint = mongoose.model("Complaint", complaintSchema);
