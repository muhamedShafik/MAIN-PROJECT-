const express = require('express');
const router = express.Router();
const authMiddleware = require("../../middleware/authcheck")
const adminController = require("../../controllers/adminController");
const { route } = require('../salesRoutes');




router.get('/dashboard',authMiddleware,adminController.getdashbord);
router.get("/daily-prices",authMiddleware,adminController.getdailyPrices);
router.post("/daily-prices", authMiddleware, adminController.setDailyPrice);
router.get("/daily-prices/:id/edit", authMiddleware, adminController.editDailyPricePage);
router.post("/daily-prices/:id/update", authMiddleware, adminController.updateDailyPrice);
router.get("/users",authMiddleware,adminController.getUsers);
router.post("/users/add",authMiddleware,adminController.addUser);
router.get("/users/search",authMiddleware,adminController.searchUsers)
router.get("/users/:id/details",authMiddleware,adminController.getUserDetails)
router.get("/payments", adminController.getPayments);
router.get("/orders", adminController.getOrdersPage);




module.exports = router;
