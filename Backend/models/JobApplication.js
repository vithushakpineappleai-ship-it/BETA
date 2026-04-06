const mongoose = require("mongoose");

const jobApplicationSchema = new mongoose.Schema(
  {
    // Personal Information
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
      minlength: [2, "First name must be at least 2 characters"],
    },
    lastName: {
      type: String,
      required: [true, "Last name is required"],
      trim: true,
      minlength: [2, "Last name must be at least 2 characters"],
    },
    emailAddress: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address",
      ],
    },
    mobileNumber: {
      type: String,
      required: false,
      trim: true,
      default: "",
    },
    address: {
      type: String,
      trim: true,
      maxlength: [200, "Address cannot exceed 200 characters"],
      default: "",
    },
    district: {
      type: String,
      trim: true,
      default: "",
      // Removed enum → allows any district name (more flexible)
      // You can add enum back later if needed
    },

    // Professional Links
    linkedinLink: {
      type: String,
      trim: true,
      default: "",
      match: [
        /^(https?:\/\/)?(www\.)?linkedin\.com\/in\/.+$/,
        "Please provide a valid LinkedIn profile URL",
      ],
    },
    portfolioLink: {
      type: String,
      trim: true,
      default: "",
    },

    // Skills / Preferences
    languages: {
      type: String,
      trim: true,
      default: "",
    },

    // Application Metadata
    appliedJobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: [true, "Job reference is required"],
      index: true,
    },

    // File Storage
    resumePath: {
      type: String,
      required: false,
      default: null,
    },
    resumeOriginalName: {
      type: String,
      required: false,
      default: null,
    },

    // Application Status & Admin Notes
    status: {
      type: String,
      enum: [
        "pending",
        "reviewed",
        "shortlisted",
        "interview",
        "rejected",
        "hired",
      ],
      default: "pending",
      index: true,
    },
    adminNotes: {
      type: String,
      trim: true,
      maxlength: [1000, "Admin notes cannot exceed 1000 characters"],
      default: "",
    },

    // Optional: link to registered user
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
      index: true,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for full name
jobApplicationSchema.virtual("fullName").get(function () {
  return `${this.firstName || ""} ${this.lastName || ""}`.trim();
});

// Prevent duplicate applications for the same job + same email
jobApplicationSchema.index(
  { appliedJobId: 1, emailAddress: 1 },
  { unique: true, background: true }
);

// Pre-save hook: normalize phone number (remove spaces, dashes, etc.)
jobApplicationSchema.pre("save", function (next) {
  if (this.mobileNumber) {
    this.mobileNumber = this.mobileNumber
      .replace(/[\s-()]/g, "") 
      .replace(/^0/, "");     
  }
  next();
});

module.exports = mongoose.model("JobApplication", jobApplicationSchema);