import crypto from 'crypto';
import mongoose from 'mongoose';
import CateringInquiry from '../models/CateringInquiry.js';
import { isDBConnected } from '../config/db.js';
import {
  broadcastAdminEvent,
  broadcastCountsUpdate,
  recordAdminNotification,
} from '../utils/notificationHub.js';

const inMemoryInquiries = [];
export const getInMemoryCateringInquiries = () => inMemoryInquiries;
const VALID_STATUSES = ['new', 'reviewed', 'quoted', 'confirmed', 'archived'];

// POST /api/catering — Public catering inquiry submission
export const submitCateringInquiry = async (req, res) => {
  try {
    const {
      name,
      email,
      phone = '',
      selectedPackage = '',
      eventType,
      eventDate,
      guestCount,
      message = '',
    } = req.body || {};

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof email !== 'string' ||
      !email.trim() ||
      typeof eventType !== 'string' ||
      !eventType.trim() ||
      typeof eventDate !== 'string' ||
      !eventDate.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in your name, email, event type, and event date.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (
      normalizedEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.',
      });
    }

    const parsedGuests = Number(guestCount);
    if (!Number.isInteger(parsedGuests) || parsedGuests < 1 || parsedGuests > 10000) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid estimated guest count (at least 1).',
      });
    }

    const sanitizedPayload = {
      name: name.trim().slice(0, 100),
      email: normalizedEmail,
      phone: typeof phone === 'string' ? phone.trim().slice(0, 30) : '',
      selectedPackage:
        typeof selectedPackage === 'string' ? selectedPackage.trim().slice(0, 100) : '',
      eventType: eventType.trim().slice(0, 100),
      eventDate: eventDate.trim().slice(0, 30),
      guestCount: parsedGuests,
      message: typeof message === 'string' ? message.trim().slice(0, 2000) : '',
    };

    if (!isDBConnected()) {
      const fiveMinsAgo = Date.now() - 5 * 60 * 1000;
      const recent = inMemoryInquiries.find(
        (inq) =>
          inq.email === sanitizedPayload.email &&
          inq.eventDate === sanitizedPayload.eventDate &&
          new Date(inq.createdAt).getTime() >= fiveMinsAgo
      );
      if (recent) {
        return res.status(429).json({
          success: false,
          message:
            'You already submitted a catering inquiry for this date recently. Please wait a few minutes or call us directly.',
        });
      }

      const inquiry = {
        _id: crypto.randomBytes(12).toString('hex'),
        ...sanitizedPayload,
        status: 'new',
        adminNote: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      inMemoryInquiries.push(inquiry);

      await recordAdminNotification({
        type: 'catering_created',
        title: `New Catering Inquiry from ${inquiry.name}`,
        message: `${inquiry.eventType} · ${inquiry.guestCount} guests on ${inquiry.eventDate}`,
        link: '/admin/catering',
        entityId: inquiry._id,
      });
      broadcastAdminEvent('catering:created', { inquiry });

      return res.status(201).json({
        success: true,
        message: "Catering inquiry received! We'll get back to you with tailored options soon.",
        data: inquiry,
      });
    }

    const recent = await CateringInquiry.findOne({
      email: sanitizedPayload.email,
      eventDate: sanitizedPayload.eventDate,
      createdAt: { $gte: new Date(Date.now() - 5 * 60 * 1000) },
    });

    if (recent) {
      return res.status(429).json({
        success: false,
        message:
          'You already submitted a catering inquiry for this date recently. Please wait a few minutes or call us directly.',
      });
    }

    const inquiry = await CateringInquiry.create(sanitizedPayload);
    const inquiryObj = inquiry.toObject ? inquiry.toObject() : inquiry;

    await recordAdminNotification({
      type: 'catering_created',
      title: `New Catering Inquiry from ${inquiryObj.name}`,
      message: `${inquiryObj.eventType} · ${inquiryObj.guestCount} guests on ${inquiryObj.eventDate}`,
      link: '/admin/catering',
      entityId: inquiryObj._id,
    });
    broadcastAdminEvent('catering:created', { inquiry: inquiryObj });

    return res.status(201).json({
      success: true,
      message: "Catering inquiry received! We'll get back to you with tailored options soon.",
      data: inquiry,
    });
  } catch (error) {
    console.error('Catering inquiry submission error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit your catering inquiry. Please try again.',
    });
  }
};

// GET /api/catering — Admin list of catering inquiries
export const getCateringInquiries = async (req, res) => {
  try {
    const rawStatus = typeof req.query.status === 'string' ? req.query.status : undefined;
    const statusFilter =
      rawStatus && VALID_STATUSES.includes(rawStatus) ? rawStatus : undefined;

    if (!isDBConnected()) {
      const filtered = statusFilter
        ? inMemoryInquiries.filter((inq) => inq.status === statusFilter)
        : [...inMemoryInquiries];
      const sorted = filtered.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
      return res.status(200).json({ success: true, data: sorted });
    }

    const query = statusFilter ? { status: statusFilter } : {};
    const inquiries = await CateringInquiry.find(query).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: inquiries });
  } catch (error) {
    console.error('Get catering inquiries error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to load catering inquiries',
    });
  }
};

// PUT /api/catering/:id — Admin update status / note
export const updateCateringInquiry = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNote } = req.body || {};

    if (
      status !== undefined &&
      (typeof status !== 'string' || !VALID_STATUSES.includes(status))
    ) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }
    if (adminNote !== undefined && typeof adminNote !== 'string') {
      return res.status(400).json({ success: false, message: 'Invalid admin note' });
    }

    if (!isDBConnected()) {
      const inquiry = inMemoryInquiries.find((inq) => inq._id === id);
      if (!inquiry) {
        return res.status(404).json({ success: false, message: 'Inquiry not found' });
      }
      if (status !== undefined) {
        inquiry.status = status;
        if (status === 'quoted' || status === 'confirmed') {
          inquiry.respondedAt = new Date().toISOString();
        }
      }
      if (adminNote !== undefined) {
        inquiry.adminNote = adminNote.trim().slice(0, 1000);
      }
      inquiry.updatedAt = new Date().toISOString();
      await broadcastCountsUpdate();
      return res.status(200).json({ success: true, data: inquiry });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    const inquiry = await CateringInquiry.findById(id);
    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    if (status !== undefined) {
      inquiry.status = status;
      if (status === 'quoted' || status === 'confirmed') {
        inquiry.respondedAt = new Date();
      }
    }
    if (adminNote !== undefined) {
      inquiry.adminNote = adminNote.trim().slice(0, 1000);
    }

    await inquiry.save();
    await broadcastCountsUpdate();
    return res.status(200).json({ success: true, data: inquiry });
  } catch (error) {
    console.error('Update catering inquiry error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update catering inquiry',
    });
  }
};

// DELETE /api/catering/:id — Admin delete inquiry
export const deleteCateringInquiry = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isDBConnected()) {
      const idx = inMemoryInquiries.findIndex((inq) => inq._id === id);
      if (idx === -1) {
        return res.status(404).json({ success: false, message: 'Inquiry not found' });
      }
      inMemoryInquiries.splice(idx, 1);
      await broadcastCountsUpdate();
      return res.status(200).json({ success: true, message: 'Inquiry deleted' });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    const deleted = await CateringInquiry.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    await broadcastCountsUpdate();
    return res.status(200).json({ success: true, message: 'Inquiry deleted' });
  } catch (error) {
    console.error('Delete catering inquiry error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete catering inquiry',
    });
  }
};
