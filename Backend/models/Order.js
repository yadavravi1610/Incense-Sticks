const mongoose = require("mongoose");
const { toImageUrl } = require("../utils/imageUrl");

const OrderSchema = new mongoose.Schema({
  userId: {
    type: String,
    ref: "is_db_user_details",
    required: true,
  },
  razorpay_order_id: {
    type: String,
    required: true,
    unique: true,
  },
  razorpay_payment_id: {
    type: String,
    required: true,
  },
  razorpay_signature: {
    type: String,
    required: true,
  },
  order_details: {
    type: [
      {
        product_id: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "is_db_product",
          required: true,
        },
       product_name: {
          type: String,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
        },
        product_price: {
          type: Number,
          required: true,
        },
        product_image: {
          type: [String],
          required: true,
        },
      },
    ],
    required: true,
  },
  name:{
    type: String,
    required: true,    
  },
  email:{
    type: String,
    required: true,
  },
  mobile_no:{
    type: String,
    required: true,
  },
  address:{
    type: String,
    required: true,
  },
  pincode:{
    type: String,
    required: true,
  },
  city:{
    type: String,
    required: true,
  },
  state:{
    type: String,
    required: true,
  },
  total_amount:{
    type: Number,
    required: true,
  },
},{
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        if (Array.isArray(ret.order_details)) {
          ret.order_details.forEach((item) => {
            if (Array.isArray(item.product_image)) {
              item.product_image = item.product_image.map(toImageUrl);
            } else {
              item.product_image = toImageUrl(item.product_image);
            }
          });
        }
        return ret;
      },
    },
});

const OrderModel = mongoose.model("is_db_order", OrderSchema);

module.exports = OrderModel ;
