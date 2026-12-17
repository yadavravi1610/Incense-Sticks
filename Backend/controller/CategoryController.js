const CategoryModel = require("../models/Category");
const AdminModel = require("../models/Admin");

const { validationResult } = require("express-validator");

const create_new_category = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
    }

    const { name } = req.body;

    const exist_admin = await AdminModel.findOne({ _id: req.token.adminId });
    if(!exist_admin){
      return res
      .status(400)
      .json({ message: "Admin not found", success: false });
    }

    const exist_category = await CategoryModel.findOne({ name: name });
    if (exist_category) {
      return res
        .status(400)
        .json({ message: "Category already exists", success: false });
    }

    const new_category = await CategoryModel.create({ name: name });
    return res.status(200).json({
      message: "Category created successfully",
      success: true,
      data: new_category,
    });
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json({ message: "Internal Server Error", success: false });
  }
};

const get_all_categories = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
    }
    const allcategories = await CategoryModel.find();
    return res
      .status(200)
      .json({
        message: "Categories fetched successfully",
        success: true,
        data: allcategories,
      });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Internal Server Error", success: false });
  }
};

const update_category = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { _id, name } = req.body;

    const exist_admin = await AdminModel.findOne({ _id: req.token.adminId });
    if(!exist_admin){
      return res
      .status(400)
      .json({ message: "Admin not found", success: false });
    }

    const category = await CategoryModel.findOne({ _id: _id });
    if (!category) {
      return res
        .status(400)
        .json({ message: "Category not found", success: false });
    }

    const updated_category = await CategoryModel.findOneAndUpdate(
      { _id: _id },
      { name: name },
    );
    return res.status(200).json({
      message: "Category updated successfully",
      success: true,
      data: updated_category,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Internal Server Error", success: false });
  }
};

const delete_category = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
    }
    const { _id } = req.body;

    const exist_admin = await AdminModel.findOne({ _id: req.token.adminId });
    if(!exist_admin){
      return res
      .status(400)
      .json({ message: "Admin not found", success: false });
    }

    const category = await CategoryModel.findOne({ _id: _id });
    if (!category) {
      return res
        .status(400)
        .json({ message: "Category not found", success: false });
    }

    const deleted_category = await CategoryModel.findOneAndDelete({
      _id: _id,
    });
    return res.status(200).json({
      message: "Category deleted successfully",
      success: true,
      data: deleted_category,
    });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ message: "Internal Server Error", success: false });
  }
};

module.exports = {
  create_new_category,
  get_all_categories,
  update_category,
  delete_category,
};
