import mongoose from 'mongoose';

const cateringInquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email'],
    },
    phone: {
      type: String,
      trim: true,
      default: '',
      maxlength: [30, 'Phone number cannot exceed 30 characters'],
    },
    selectedPackage: {
      type: String,
      trim: true,
      default: '',
      maxlength: [100, 'Package name cannot exceed 100 characters'],
    },
    eventType: {
      type: String,
      required: [true, 'Event type is required'],
      trim: true,
      maxlength: [100, 'Event type cannot exceed 100 characters'],
    },
    eventDate: {
      type: String,
      required: [true, 'Event date is required'],
      trim: true,
    },
    guestCount: {
      type: Number,
      required: [true, 'Estimated guest count is required'],
      min: [1, 'Guest count must be at least 1'],
      max: [10000, 'Guest count cannot exceed 10,000'],
    },
    message: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Message cannot exceed 2000 characters'],
    },
    status: {
      type: String,
      enum: ['new', 'reviewed', 'quoted', 'confirmed', 'archived'],
      default: 'new',
    },
    adminNote: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Admin note cannot exceed 1000 characters'],
    },
    respondedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

cateringInquirySchema.index({ createdAt: -1 });
cateringInquirySchema.index({ status: 1 });

const CateringInquiry = mongoose.model('CateringInquiry', cateringInquirySchema);

export default CateringInquiry;
