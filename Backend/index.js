require("dotenv").config()
const dbToConnect = require("./db/db");
dbToConnect()
const AdminRoute = require("./routes/AdminRoute");
const CategoryRoute = require("./routes/CategoryRoute");
const express= require("express");
const app = express();
const cors = require("cors");
const ProductRoute = require("./routes/ProductRoute");
const OrderRoute = require("./routes/OrderRoute");
const UserRoute = require("./routes/UserRoute");
const CartRoute = require("./routes/CartRoute");
const UnusedCouponCodeRoute = require("./routes/UnusedCouponCodeRoute")

app.use(cors());
app.use(express.json());

app.use("/assets",express.static("statics"))
app.use("/api/admin",AdminRoute);
app.use("/api/category", CategoryRoute);
app.use("/api/product", ProductRoute);
app.use("/api/order", OrderRoute);
app.use("/api/user", UserRoute);
app.use("/api/cart", CartRoute);
app.use("/api/coupon_code", UnusedCouponCodeRoute);

app.listen(process.env.PORT,()=>{
    console.log(`Server is running on port ${process.env.PORT}`);
})