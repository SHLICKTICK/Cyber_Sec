import crypto from 'crypto';
import mongoose from 'mongoose';
import Contact from '../models/Contact.js';
import { isDBConnected } from '../config/db.js';
import {
  broadcastAdminEvent,
  broadcastCountsUpdate,
  recordAdminNotification,
} from '../utils/notificationHub.js';

const inMemoryContacts = [];
export const getInMemoryContacts = () => inMemoryContacts;
const VALID_STATUSES = ['new', 'read', 'replied', 'archived'];

// @desc    Submit contact form
// @route   POST /api/contact
// @access  Public
export const submitContact = async (req, res) => {
  try {
    const { name, email, message } = req.body || {};

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof message !== 'string' ||
      !name.trim() ||
      !email.trim() ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        error: 'All fields are required'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid email address'
      });
    }

    if (!isDBConnected()) {
      const fiveMinsAgo = Date.now() - 5 * 60 * 1000;
      const recentSubmission = inMemoryContacts.find(
        (c) => c.email === normalizedEmail && new Date(c.createdAt).getTime() >= fiveMinsAgo
      );
      if (recentSubmission) {
        return res.status(429).json({
          success: false,
          error: 'You have already submitted a message recently. Please wait a few minutes.'
        });
      }

      const contact = {
        _id: crypto.randomBytes(12).toString('hex'),
        name: name.trim(),
        email: normalizedEmail,
        message: message.trim(),
        status: 'new',
        ip: req.ip || req.headers['x-forwarded-for'] || 'Unknown',
        createdAt: new Date().toISOString(),
      };
      inMemoryContacts.push(contact);

      await recordAdminNotification({
        type: 'contact_created',
        title: `New Message from ${contact.name}`,
        message: contact.message.slice(0, 120),
        link: '/admin/messages',
        entityId: contact._id,
      });
      broadcastAdminEvent('contact:created', { contact });

      return res.status(201).json({
        success: true,
        message: 'Message sent successfully! We\'ll get back to you soon.',
        data: {
          id: contact._id,
          name: contact.name,
          email: contact.email,
          createdAt: contact.createdAt
        }
      });
    }

    // Check for duplicate submissions (prevent spam)
    const recentSubmission = await Contact.findOne({
      email: normalizedEmail,
      createdAt: { $gte: new Date(Date.now() - 5 * 60 * 1000) }
    });

    if (recentSubmission) {
      return res.status(429).json({
        success: false,
        error: 'You have already submitted a message recently. Please wait a few minutes.'
      });
    }

    // Create contact message
    const contact = await Contact.create({
      name: name.trim(),
      email: normalizedEmail,
      message: message.trim(),
      ip: req.ip || req.headers['x-forwarded-for'] || 'Unknown'
    });

    const contactObj = contact.toObject ? contact.toObject() : contact;
    await recordAdminNotification({
      type: 'contact_created',
      title: `New Message from ${contactObj.name}`,
      message: contactObj.message.slice(0, 120),
      link: '/admin/messages',
      entityId: contactObj._id,
    });
    broadcastAdminEvent('contact:created', { contact: contactObj });

    res.status(201).json({
      success: true,
      message: 'Message sent successfully! We\'ll get back to you soon.',
      data: {
        id: contact._id,
        name: contact.name,
        email: contact.email,
        createdAt: contact.createdAt
      }
    });

  } catch (error) {
    console.error('Contact submission error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to send message. Please try again.'
    });
  }
};

// @desc    Get all contact messages (Admin)
// @route   GET /api/contact
// @access  Private/Admin
export const getContacts = async (req, res) => {
  try {
    const rawStatus = typeof req.query.status === 'string' ? req.query.status : undefined;
    const statusFilter = rawStatus && VALID_STATUSES.includes(rawStatus) ? rawStatus : undefined;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));

    if (!isDBConnected()) {
      const filtered = statusFilter
        ? inMemoryContacts.filter((c) => c.status === statusFilter)
        : [...inMemoryContacts];
      const sorted = filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      const total = sorted.length;
      const start = (page - 1) * limit;
      const paged = sorted.slice(start, start + limit);
      return res.json({
        success: true,
        data: paged,
        pagination: {
          total,
          page,
          pages: Math.ceil(total / limit)
        }
      });
    }

    const query = {};
    if (statusFilter) query.status = statusFilter;

    const contacts = await Contact.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit);

    const total = await Contact.countDocuments(query);

    res.json({
      success: true,
      data: contacts,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch messages'
    });
  }
};

// @desc    Get single contact message
// @route   GET /api/contact/:id
// @access  Private/Admin
export const getContactById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isDBConnected()) {
      const contact = inMemoryContacts.find((c) => c._id === id);
      if (!contact) {
        return res.status(404).json({ success: false, error: 'Message not found' });
      }
      return res.json({ success: true, data: contact });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, error: 'Message not found' });
    }

    const contact = await Contact.findById(id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        error: 'Message not found'
      });
    }

    res.json({
      success: true,
      data: contact
    });
  } catch (error) {
    console.error('Get contact error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch message'
    });
  }
};

// @desc    Update contact status
// @route   PUT /api/contact/:id
// @access  Private/Admin
export const updateContactStatus = async (req, res) => {
  try {
    const { status, responseNote } = req.body || {};
    const { id } = req.params;

    if (status !== undefined && (typeof status !== 'string' || !VALID_STATUSES.includes(status))) {
      return res.status(400).json({ success: false, error: 'Invalid status value' });
    }
    if (responseNote !== undefined && typeof responseNote !== 'string') {
      return res.status(400).json({ success: false, error: 'Invalid response note' });
    }

    if (!isDBConnected()) {
      const contact = inMemoryContacts.find((c) => c._id === id);
      if (!contact) {
        return res.status(404).json({ success: false, error: 'Message not found' });
      }
      contact.status = status || contact.status;
      if (status === 'replied') contact.respondedAt = new Date().toISOString();
      if (responseNote) contact.responseNote = responseNote.trim();
      await broadcastCountsUpdate();
      return res.json({
        success: true,
        message: 'Message updated successfully',
        data: contact
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, error: 'Message not found' });
    }

    const contact = await Contact.findById(id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        error: 'Message not found'
      });
    }

    contact.status = status || contact.status;

    if (status === 'replied') {
      contact.respondedAt = Date.now();
    }

    if (responseNote) {
      contact.responseNote = responseNote.trim();
    }

    await contact.save();
    await broadcastCountsUpdate();

    res.json({
      success: true,
      message: 'Message updated successfully',
      data: contact
    });
  } catch (error) {
    console.error('Update contact error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update message'
    });
  }
};

// @desc    Delete contact message
// @route   DELETE /api/contact/:id
// @access  Private/Admin
export const deleteContact = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isDBConnected()) {
      const idx = inMemoryContacts.findIndex((c) => c._id === id);
      if (idx === -1) {
        return res.status(404).json({ success: false, error: 'Message not found' });
      }
      inMemoryContacts.splice(idx, 1);
      await broadcastCountsUpdate();
      return res.json({ success: true, message: 'Message deleted successfully' });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, error: 'Message not found' });
    }

    const contact = await Contact.findByIdAndDelete(id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        error: 'Message not found'
      });
    }

    await broadcastCountsUpdate();

    res.json({
      success: true,
      message: 'Message deleted successfully'
    });
  } catch (error) {
    console.error('Delete contact error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete message'
    });
  }
};

// @desc    Get contact statistics
// @route   GET /api/contact/stats
// @access  Private/Admin
export const getContactStats = async (req, res) => {
  try {
    if (!isDBConnected()) {
      const total = inMemoryContacts.length;
      const newCount = inMemoryContacts.filter((c) => c.status === 'new').length;
      const repliedCount = inMemoryContacts.filter((c) => c.status === 'replied').length;
      const archivedCount = inMemoryContacts.filter((c) => c.status === 'archived').length;
      const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      const weekly = inMemoryContacts.filter((c) => new Date(c.createdAt).getTime() >= sevenDaysAgo).length;

      return res.json({
        success: true,
        data: {
          total,
          new: newCount,
          replied: repliedCount,
          archived: archivedCount,
          weekly,
          unread: newCount
        }
      });
    }

    const total = await Contact.countDocuments();
    const newCount = await Contact.countDocuments({ status: 'new' });
    const repliedCount = await Contact.countDocuments({ status: 'replied' });
    const archivedCount = await Contact.countDocuments({ status: 'archived' });

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const weekly = await Contact.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });

    res.json({
      success: true,
      data: {
        total,
        new: newCount,
        replied: repliedCount,
        archived: archivedCount,
        weekly,
        unread: newCount
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch statistics'
    });
  }
};