const mongoose = require("mongoose");
const { toImageUrl } = require("../utils/imageUrl");

const ProductSchema = new mongoose.Schema(
  {
    productname: {
      type: String,
      required: true,
      unique: true,
    },
    brandname: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      ref: "is_db_category",
      required: true,
    },
    fragrance_type: {
      type: String,
      required: true,
    },
    mrp: {
      type: Number,
      required: true,
    },
    discount_rate: {
      type: Number,
      required: true,
    },
    actual_price: {
      type: Number,
      required: true,
    },
    stock: {
      type: Number,
      required: true,
    },
    product_description: {
      type: String,
      required: true,
    },
    burning_time: {
      type: String,
      required: true,
    },
    number_of_sticks: {
      type: Number,
      required: true,    
    },
    weight: {
      type: String,
      required: true,
    },
    material:{
        type: String,
        required: true
    },
    images:{
        type:[String],
        required:true
    }
  },
  {
    timestamps: true,
    // Images are saved as paths; send them as full URLs
    toJSON: {
      transform: (doc, ret) => {
        if (Array.isArray(ret.images)) ret.images = ret.images.map(toImageUrl);
        return ret;
      },
    },
  },
);

// Text index required for $text search. Weights rank name/brand matches above description matches.
// ProductSchema.index(
//   {
//     productname: "text",
//     brandname: "text",
//     category: "text",
//     fragrance_type: "text",
//     material: "text",
//     product_description: "text",
//   },
//   {
//     name: "product_text_search",
//     weights: {
//       productname: 10,
//       brandname: 5,
//       category: 4,
//       fragrance_type: 4,
//       material: 2,
//       product_description: 1,
//     },
//   },
// );

const ProductModel = mongoose.model("is_db_product", ProductSchema);

module.exports = ProductModel;
