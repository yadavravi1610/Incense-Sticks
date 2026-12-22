const express = require("express");
const router = express.Router();
const { validationResult } = require("express-validator");
const AdminModel = require("../models/Admin");
const ProductModel = require("../models/Product");
const path = require("path");
const fs = require("fs");

const deleteAllFiles = (files) => {
  files.map((ele) => {
    if (fs.existsSync(ele.path)) {
      fs.unlinkSync(ele.path);
    }
  });
};

const imageUrls = (files) => {
  let urls = [];
  files.map((ele) => {
    let newURL = `${process.env.BASE_URL}/assets/product_images/${ele.filename}`;
    urls.push(newURL);
  });
  return urls;
};

const create_new_product = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      deleteAllFiles(req.files);
      return res.status(400).json({ errors: errors.array() });
    }

    const exist_admin = await AdminModel.findOne({ _id: req.token.adminId });
    if (!exist_admin) {
      deleteAllFiles(req.files);

      return res
        .status(400)
        .json({ message: "Admin not found", success: false });
    }

    const {
      productname,
      brandname,
      category,
      fragrance_type,
      mrp,
      discount_rate,
      actual_price,
      stock,
      product_description,
      burning_time,
      number_of_sticks,
      weight,
      material,
    } = req.body;

    const images = imageUrls(req.files);

    const exist_product = await ProductModel.findOne({
      productname: productname,
    });
    if (exist_product) {
      deleteAllFiles(req.files);
      return res
        .status(400)
        .json({ message: "Product already exists", success: false });
    }

    const new_product = await ProductModel.create({
      productname: productname,
      brandname: brandname,
      category: category,
      fragrance_type: fragrance_type,
      mrp: mrp,
      discount_rate: discount_rate,
      actual_price: actual_price,
      stock: stock,
      product_description: product_description,
      burning_time: burning_time,
      number_of_sticks: number_of_sticks,
      weight: weight,
      material: material,
      images: images,
    });

    return res.status(200).json({
      message: "Product created successfully",
      success: true,
      data: new_product,
    });
  } catch (error) {
    console.log(error);
    deleteAllFiles(req.files);
    return res
      .status(500)
      .json({ message: "Internal Server Error 1", success: false });
  }
};

// Escapes characters that have a special meaning in a regular expression,
// so a search like "rose+" is matched as plain text.
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const SORT_OPTIONS = {
  newest: { _id: -1 },
  price_low_high: { actual_price: 1 },
  price_high_low: { actual_price: -1 },
  discount: { discount_rate: -1 },
};

// GET /api/product/get-all-products
// Optional query: search, category, sort (newest | price_low_high | price_high_low | discount),
// page + limit (send limit to get one page at a time; without it all products come back)
const get_all_products = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { search, category, sort } = req.query;
    const limit = req.query.limit ? Number(req.query.limit) : 0;
    const page = req.query.page ? Number(req.query.page) : 1;
    const filter = {};

    if (search && search.trim() !== "") {
      // Part of a word is enough: "ros" finds "Rose".
      const pattern = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [
        { productname: pattern },
        { brandname: pattern },
        { category: pattern },
        { fragrance_type: pattern },
      ];
    }

    if (category && category.trim() !== "") {
      filter.category = new RegExp(`^${escapeRegex(category.trim())}$`, "i");
    }

    const [products, total] = await Promise.all([
      ProductModel.find(filter)
        .sort(SORT_OPTIONS[sort] || SORT_OPTIONS.newest)
        .skip(limit ? (page - 1) * limit : 0)
        .limit(limit),
      ProductModel.countDocuments(filter),
    ]);

    return res.status(200).json({
      message: "Products fetched successfully",
      success: true,
      data: products,
      total: total,
      page: limit ? page : 1,
      totalPages: limit ? Math.ceil(total / limit) : 1,
    });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ message: "Internal Server Error", success: false });
  }
};

// GET /api/product/get-product/:id
const get_single_product = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const product = await ProductModel.findOne({ _id: req.params.id });
    if (!product) {
      return res
        .status(404)
        .json({ message: "Product not found", success: false });
    }

    return res.status(200).json({
      message: "Product fetched successfully",
      success: true,
      data: product,
    });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ message: "Internal Server Error", success: false });
  }
};

const delete_specific_product = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      deleteAllFiles(req.files);
      return res.status(400).json({ errors: errors.array() });
    }

    const exist_admin = await AdminModel.findOne({ _id: req.token.adminId });
    if (!exist_admin) {
      return res
        .status(400)
        .json({ message: "Admin not found", success: false });
    }

    const { _id } = req.body;

    const exist_product = await ProductModel.findOne({ _id: _id });
    if (!exist_product) {
      return res
        .status(400)
        .json({ message: "Product not found", success: false });
    }

    exist_product.images.map((ele) => {
      const joinPath = path.join(
        process.cwd(),
        "statics",
        "product_images",
        "/",
      );
      const newURL = ele.replace(
        "http://localhost:8500/assets/product_images/",
        joinPath,
      );
      if (fs.existsSync(newURL)) {
        fs.unlinkSync(newURL);
      }
    });

    await ProductModel.deleteOne({ _id: _id });
    return res.status(200).json({
      message: "Product deleted successfully",
      success: true,
    });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ message: "Internals Server Error", success: false });
  }
};

const update_product_details = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const exist_admin = await AdminModel.findOne({ _id: req.token.adminId });
    if (!exist_admin) {
      return res
        .status(400)
        .json({ message: "Admin not found", success: false });
    }

    const {
      _id,
      productname,
      brandname,
      category,
      fragrance_type,
      mrp,
      discount_rate,
      actual_price,
      stock,
      product_description,
      burning_time,
      number_of_sticks,
      weight,
      material,
    } = req.body;

    const exist_product = await ProductModel.findOne({
      _id: _id,
    });
    if (!exist_product) {
      return res
        .status(400)
        .json({ message: "Product doesn't exists", success: false });
    }

    exist_product.productname = productname;
    exist_product.brandname = brandname;
    exist_product.category = category;
    exist_product.fragrance_type = fragrance_type;
    exist_product.mrp = mrp;
    exist_product.discount_rate = discount_rate;
    exist_product.actual_price = actual_price;
    exist_product.stock = stock;
    exist_product.product_description = product_description;
    exist_product.burning_time = burning_time;
    exist_product.number_of_sticks = number_of_sticks;
    exist_product.weight = weight;
    exist_product.material = material;
    await exist_product.save();

    return res.status(200).json({
      message: "Product updated successfully",
      success: true,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Internal Server Error", success: false });
  }
};

const update_product_images = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      if (fs.existsSync(req.files[0].path)) {
        fs.unlinkSync(req.files[0].path);
      }
      return res.status(400).json({ errors: errors.array() });
    }

    const exist_admin = await AdminModel.findOne({ _id: req.token.adminId });
    if (!exist_admin) {
      if (fs.existsSync(req.files[0].path)) {
        fs.unlinkSync(req.files[0].path);
      }
      return res
        .status(400)
        .json({ message: "Admin not found", success: false });
    }
    const { _id} = req.body;
    const index = Number(req.body.index);
    const exist_product = await ProductModel.findOne({
      _id: _id,
    });
    if (!exist_product) {
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res
        .status(400)
        .json({ message: "Product doesn't exists", success: false });
    }

    if (exist_product.images.length <= index) {
      if (fs.existsSync(req.files[index].path)) {
        fs.unlinkSync(req.files[index].path);
      }
      return res.status(400).json({ message: "Invalid index", success: false });
    }

    
    const joinPath = path.join(
      process.cwd(),
      "statics",
      "product_images",
      "/",
    );
    const newURL = exist_product.images[index].replace(
      "http://localhost:8500/assets/product_images/",
      joinPath,
    );
    // console.log(newURL);
    if (fs.existsSync(newURL)) {
      fs.unlinkSync(newURL);
    }
    // console.log(req.file);
    
    let URL = `${process.env.BASE_URL}/assets/product_images/${req.file.filename}`;
    exist_product.images[index] = URL;
    await exist_product.save();
    // console.log(URL)
    return res.status(200).json({
      message: "Product Image updated successfully",
      success: true,
      data: exist_product.images[index],
    });

  } catch (error) {
    console.log(error);
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    return res
      .status(500)
      .json({ message: "Internal Server Error", success: false });
  }
};

module.exports = {
  create_new_product,
  get_all_products,
  get_single_product,
  delete_specific_product,
  update_product_details,
  update_product_images,
};
