import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true },
  image: { type: String },
});

const orderSchema = new mongoose.Schema({
  customerInfo: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, default: '' },
  },
  fulfillmentMethod: {
    type: String,
    enum: ['delivery', 'pickup'],
    default: 'delivery',
  },
  deliveryNotes: {
    type: String,
    default: '',
  },
  paymentMethod: {
    type: String,
    enum: ['cash_on_delivery', 'pay_on_collection'],
    default: 'cash_on_delivery',
  },
  items: [orderItemSchema],
  subtotal: { type: Number, required: true },
  tax: { type: Number, required: true },
  total: { type: Number, required: true },
  status: {
    type: String,
    enum: ['received', 'preparing', 'driver_assigned', 'on_the_way', 'delivered', 'ready_for_pickup', 'collected', 'cancelled'],
    default: 'received',
  },
}, { timestamps: true });

const Order = mongoose.model('Order', orderSchema);

export default Order;