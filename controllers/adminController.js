const DailyPrice = require("../models/dailyPrices")
const User = require("../models/user")

const  getdashbord= async (req, res) => {
  const user = { name: 'Arun Kumar', role: 'Admin' };

  const todayPricePerBox = 120;
  const todayDate = 'May 15, 2024';
  const boxesToday = 285;
  const amountCollectedToday = '34,200.00';
  const pendingAmountToday = '5,800.00';

  const tomorrowOrders = [
    { shop: 'Daily Bites Bakery',   boxes: 100, discount: '5.00', status: 'Confirmed' },
    { shop: 'Fresh Greens Market',  boxes: 75,  discount: '-',    status: 'Draft' },
    { shop: 'The Coffee Nook',      boxes: 30,  discount: '2.50', status: 'Confirmed' },
    { shop: 'Urban Spices Emporium',boxes: 120, discount: '1.00', status: 'Cancelled' },
    { shop: 'Sweet Treats Haven',   boxes: 45,  discount: '3.00', status: 'Draft' }
  ];

  res.render('admin/dashboard', {
    title: 'Admin Dashboard',
    user,
    todayPricePerBox,
    todayDate,
    boxesToday,
    amountCollectedToday,
    pendingAmountToday,
    tomorrowOrders
  })}
  // payment dummy data

// Admin Payments Controller
const getPayments = async (req, res) => {
  const user = { name: "Arun Kumar", role: "Admin" };

  const payments = [
    {
      date: "2023-10-26",
      shop: "Fashion Hub",
      orderId: "ORD-10021",
      amount: "1250.00",
      method: "ONLINE",
      collectedBy: "Alice Johnson",
      note: "Payment successful; order dispatched."
    },
    {
      date: "2023-10-26",
      shop: "Tech Gadgets",
      orderId: "ORD-10022",
      amount: "2035.50",
      method: "ONLINE",
      collectedBy: "Bob Williams",
      note: "Delivery pending."
    },
    {
      date: "2023-10-25",
      shop: "Home Decor",
      orderId: "ORD-10023",
      amount: "799.00",
      method: "ONLINE",
      collectedBy: "Ethan Brown",
      note: "Refund requested by customer."
    },
    {
      date: "2023-10-25",
      shop: "Book Worms",
      orderId: "ORD-10024",
      amount: "649.00",
      method: "ONLINE",
      collectedBy: "Charlie Brown",
      note: "N/A"
    },
    {
      date: "2023-10-24",
      shop: "Grocery Gate",
      orderId: "ORD-10025",
      amount: "990.00",
      method: "ONLINE",
      collectedBy: "David Green",
      note: "Customer unavailable for delivery."
    },
    {
      date: "2023-10-24",
      shop: "Pet Palace",
      orderId: "ORD-10026",
      amount: "1260.75",
      method: "ONLINE",
      collectedBy: "Eva Davis",
      note: "Transaction flagged for review."
    },
    {
      date: "2023-10-23",
      shop: "Auto Parts",
      orderId: "ORD-10027",
      amount: "1550.00",
      method: "ONLINE",
      collectedBy: "Frank White",
      note: "Installation service booked."
    },
    {
      date: "2023-10-23",
      shop: "Garden Tools",
      orderId: "ORD-10028",
      amount: "890.00",
      method: "ONLINE",
      collectedBy: "Hank King",
      note: "Partially refunded."
    },
    {
      date: "2023-10-22",
      shop: "Art Supplies",
      orderId: "ORD-10029",
      amount: "1320.40",
      method: "ONLINE",
      collectedBy: "Ivan Scott",
      note: "Packed and ready to ship."
    },
    {
      date: "2023-10-22",
      shop: "Toy Kingdom",
      orderId: "ORD-10030",
      amount: "950.00",
      method: "ONLINE",
      collectedBy: "Karl Baker",
      note: "Gift wrapping requested."
    }
  ];


  res.render("admin/payments", {
    title: "Payments",
    user,
    payments
  });
};

  // orders dummy data 
  // controllers/adminOrdersController.js
const getOrdersPage = async (req, res) => {
  const user = { name: "Arun Kumar", role: "Admin" };

  const deliveryDateValue = "2023-10-22";

  const shops = [
    { id: "shop1", name: "Daily Bites Bakery" },
    { id: "shop2", name: "Fresh Greens Market" },
    { id: "shop3", name: "The Coffee Nook" },
    { id: "shop4", name: "Urban Spices Emporium" },
    { id: "shop5", name: "Sweet Treats Haven" }
  ];

  const ordersForDate = [
    { shop: "Daily Bites Bakery",      boxes: 100, discountPerBox: "₹5.00",  date: "2023-10-22" },
    { shop: "Fresh Greens Market",     boxes: 75,  discountPerBox: "₹0.00",  date: "2023-10-22" },
    { shop: "The Coffee Nook",         boxes: 30,  discountPerBox: "₹2.50",  date: "2023-10-22" },
    { shop: "Urban Spices Emporium",   boxes: 120, discountPerBox: "₹1.00",  date: "2023-10-22" },
    { shop: "Sweet Treats Haven",      boxes: 45,  discountPerBox: "₹3.00",  date: "2023-10-22" }
  ];

  res.render("admin/orders", {
    title: "Orders",
    user,
    deliveryDateValue,
    shops,
    ordersForDate
  });
};





const getUsers = async (req, res) => {
  try {

   
    const users = await User.find({ role: "shop" }).sort({ createdAt: -1 }).limit(4);

    const formatted = users.map(u => ({
      originalId: u._id,
      id: u._id.toString().slice(-6).toUpperCase(),
      name: u.name,
      phone: u.phone,
      location: u.location || "N/A",
      role: u.role,
      balance: u.balance || 0,
      initials: u.name.substring(0, 2).toUpperCase(),
      avatar: ["yellow", "mint", "blue", "pink", "gray"][Math.floor(Math.random() * 5)]
    }));

    return res.render("admin/users", {
      user: req.user,
      users: formatted
    });

  } catch (err) {
    console.log("Get Users Error:", err);
    return res.status(500).send("Server error");
  }
};






const setDailyPrice = async (req, res) => {
  try {
    const { price, date } = req.body;
    const userId = req.user.id;

    if (!price || !date) {
      return res.status(400).send("Price and date required");
    }

    // Prevent duplicate date
    const exists = await DailyPrice.findOne({ priceDate: date });
    if (exists) {
      return res.status(400).send("Price already exists for this date");
    }

    await DailyPrice.create({
      priceDate: date,
      pricePerBox: price,
      createdBy: userId
    });

    return res.redirect("/admin/daily-prices");

  } catch (err) {
    console.log("Daily price error:", err);
    return res.status(500).send("Server error");
  }
};


const getdailyPrices = async (req, res) => {
  const user = req.user;

  const todayISO = new Date().toISOString().slice(0, 10);

  const todayPriceData = await DailyPrice.findOne({ priceDate: todayISO });

  const recent = await DailyPrice.find().sort({ priceDate: -1 }).limit(5);

  const recentPrices = recent.map(p => ({
    id: p._id,
    displayDate: new Date(p.priceDate).toDateString(),
    price: p.pricePerBox
  }));

  res.render("admin/dailyPrices", {
    title: "Daily Prices",
    user,
    todayISO,
    todayPrice: todayPriceData?.pricePerBox || "",
    recentPrices
  });
};

const editDailyPricePage = async (req,res)=>{
  try {
    const priceId = req.params.id;

    const price = await DailyPrice.findById(priceId)
   if (!price) return res.status(404).json({ success: false, message: "Price not found" });


     res.json({ success: true, price });

  } catch (err) {
     console.log("Edit page error:", err);
    return res.status(500).send("Server error");
  }
}
// Update price
const updateDailyPrice = async (req, res) => {
  try {
    const priceId = req.params.id;
    const { price, date } = req.body;

    await DailyPrice.findByIdAndUpdate(priceId, {
      pricePerBox: price,
      priceDate: date,
    });

    return res.redirect("/admin/daily-prices");

  } catch (err) {
    console.log("Update error:", err);
    return res.status(500).send("Server error");
  }
};


/*
adding user  in user page
*/
const addUser = async (req,res)=>{
  try {
    const {name,phone,location,role} = req.body;

    if(!name || !phone ||!role){
      return res.status(400).send("all required field missing");
    }
        const exists = await User.findOne({ phone });
    if (exists) {
      return res.status(400).send("User with this phone already exists");
    }

    const user = await User.create({
      name,
      phone,
      location,
      role
    });

    return res.redirect("/admin/users");

  } catch (err) {
     console.log("Add user error:", err);
    return res.status(500).send("Server Error");
  }
}

// search bar in user.js
const searchUsers = async (req, res) => {
  try {
    const q = req.query.q || "";
    const regex = new RegExp(q, "i");

    let filter = {
      role: "shop", 
      $or: [{ name: regex }, { phone: regex }]
    };

    const users = await User.find(filter);

    res.json(users);

  } catch (err) {
    console.log("Search error:", err);
    res.status(500).json({ error: "Server error" });
  }
};
// get users profiledetails

const getUserDetails = async (req,res)=>{
  try {
    const id =req.params.id;
    const user = await User.findById(id)
    if(!user){
      return res.status(404).json({error:"User not Found"})
    }
    res.json({
      name: user.name,
      phone: user.phone,
      location: user.location || "N/A",
      balance: user.balance || 0,
      totalBoxes: user.totalBoxes || 0,
      totalAmount: user.totalAmount || 0,
      totalPaid: user.totalPaid || 0,
      orders: [],     
      payments: [] 
    })
  } catch (err) {
      console.log("getUserDetails error:", err);
    res.status(500).json({ error: "Server error" });
  }
}

  module.exports={getdashbord,getdailyPrices, setDailyPrice,editDailyPricePage,updateDailyPrice,getUsers,addUser,searchUsers,getUserDetails, getPayments,getOrdersPage}


  