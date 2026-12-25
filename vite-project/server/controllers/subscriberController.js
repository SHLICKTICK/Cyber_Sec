import crypto from 'crypto';
import mongoose from 'mongoose';
import Subscriber from '../models/Subscriber.js';
import { isDBConnected } from '../config/db.js';
import {
  broadcastAdminEvent,
  broadcastCountsUpdate,
  recordAdminNotification,
} from '../utils/notificationHub.js';

const inMemorySubscribers = [];
export const getInMemorySubscribers = () => inMemorySubscribers;

const SUCCESS_MESSAGE =
  "You're in! You'll be the first to know about new flavors, special offers, and exclusive deals.";
const ALREADY_SUBSCRIBED_MESSAGE =
  "You're already part of the crew! You'll be the first to know about new flavors, special offers, and exclusive deals.";

// POST /api/subscribers — Save email for upcoming newsletter & deals
export const subscribeEmail = async (req, res) => {
  try {
    const { email } = req.body || {};

    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your email address.',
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

    if (!isDBConnected()) {
      const existing = inMemorySubscribers.find(
        (sub) => sub.email === normalizedEmail
      );
      if (existing) {
        return res.status(200).json({
          success: true,
          alreadySubscribed: true,
          message: ALREADY_SUBSCRIBED_MESSAGE,
        });
      }

      const entry = {
        _id: crypto.randomBytes(12).toString('hex'),
        email: normalizedEmail,
        createdAt: new Date().toISOString(),
      };
      inMemorySubscribers.push(entry);

      await recordAdminNotification({
        type: 'subscriber_created',
        title: 'New Crew Signup',
        message: `${normalizedEmail} joined the Crew list`,
        link: '/admin/subscribers',
        entityId: entry._id,
      });
      broadcastAdminEvent('subscriber:created', { subscriber: entry });

      return res.status(201).json({
        success: true,
        alreadySubscribed: false,
        message: SUCCESS_MESSAGE,
      });
    }

    const existing = await Subscriber.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(200).json({
        success: true,
        alreadySubscribed: true,
        message: ALREADY_SUBSCRIBED_MESSAGE,
      });
    }

    const created = await Subscriber.create({ email: normalizedEmail });
    const subObj = created.toObject ? created.toObject() : created;

    await recordAdminNotification({
      type: 'subscriber_created',
      title: 'New Crew Signup',
      message: `${normalizedEmail} joined the Crew list`,
      link: '/admin/subscribers',
      entityId: subObj._id,
    });
    broadcastAdminEvent('subscriber:created', { subscriber: subObj });

    return res.status(201).json({
      success: true,
      alreadySubscribed: false,
      message: SUCCESS_MESSAGE,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(200).json({
        success: true,
        alreadySubscribed: true,
        message: ALREADY_SUBSCRIBED_MESSAGE,
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Unable to save your email right now. Please try again.',
    });
  }
};

// GET /api/subscribers — List stored emails (Admin)
export const getSubscribers = async (req, res) => {
  try {
    if (!isDBConnected()) {
      const sorted = [...inMemorySubscribers].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
      return res.status(200).json({ success: true, data: sorted });
    }

    const subscribers = await Subscriber.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: subscribers });
  } catch (error) {
    console.error('Get subscribers error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to load subscribers',
    });
  }
};

// DELETE /api/subscribers/:id — Remove a subscriber email (Admin)
export const deleteSubscriber = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isDBConnected()) {
      const idx = inMemorySubscribers.findIndex((sub) => sub._id === id);
      if (idx === -1) {
        return res.status(404).json({ success: false, message: 'Subscriber not found' });
      }
      inMemorySubscribers.splice(idx, 1);
      await broadcastCountsUpdate();
      return res.status(200).json({ success: true, message: 'Subscriber removed' });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, message: 'Subscriber not found' });
    }

    const deleted = await Subscriber.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Subscriber not found' });
    }

    await broadcastCountsUpdate();
    return res.status(200).json({ success: true, message: 'Subscriber removed' });
  } catch (error) {
    console.error('Delete subscriber error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to remove subscriber',
    });
  }
};
