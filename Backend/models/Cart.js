const mongoose = require("mongoose");
const { toImageUrl } = require("../utils/imageUrl");

const CartSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      ref: "is_db_user_details",
      required: true,
    },
    product_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "is_db_product",
      required: true,
    },
    product_name: {
      type: String,
      required: true,
    },
    product_price:{
      type: Number,
      required: true,
    },
    product_image: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      default: 1,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        ret.product_image = toImageUrl(ret.product_image);
        return ret;
      },
    },
  },
);

const CartModel = mongoose.model("is_db_cart", CartSchema);

module.exports = CartModel;
