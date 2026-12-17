const {validationResult } = require('express-validator');
const AdminModel = require('../models/Admin');
const UnusedCouponCodeModel = require('../models/UnusedCouponCode');


const create_new_coupon = async (req, res) => {

    try{
        const errors = validationResult(req);
        if(!errors.isEmpty()){
            return res.status(400).json({errors: errors.array()})
        }

        const {name, discount, maxDiscount} = req.body

        const exist_admin = AdminModel.findOne({_id:req.token._id})
        if(!exist_admin){
            return res.status(400).json({message:"Invalid Authentication", success:false})
        }

        const exist_coupon_code = UnusedCouponCodeModel.findOne({name:name})
        if(exist_coupon_code){
            return res.status(400).json({message:"Coupon code already exist", success:false})
        }

        const new_coupon_code = new UnusedCouponCodeModel({
            name:name,
            discount:discount,
            maxDiscount:maxDiscount
        })

        await new_coupon_code.save();
    }
    catch(error){
        return res.status(500).json({message:"Internal Server Error", success:false})
    }
}

const delete_coupon_code = async(req,res)=>{

    try {
        const errors = validationResult(req)
        if(!errors.isEmpty()){
            return res.status(400).json({errors: errors.array()})
        }

        const {_id} = req.body

        const exist_admin = AdminModel.findOne({_id:req.token._id})
        if(!exist_admin){
            return res.status(400).json({message:"Invalid Authentication", success:false})
        }

        const exist_coupon_code = await UnusedCouponCodeModel.findOne({_id:_id})
        if(!exist_coupon_code){
            return res.status(400).json({message:"Coupon code does not exist", success:false})
        }

        await UnusedCouponCodeModel.deleteOne({_id:_id})

    } catch (error) {
        return res.status(500).json({message:"Internal Server Error", success:false})
    }
}

module.exports= {create_new_coupon, delete_coupon_code}