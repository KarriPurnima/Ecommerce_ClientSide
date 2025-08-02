var express = require("express");
var router = express.Router();
const Users = require("../models/userSchema");
const sgMail = require("@sendgrid/mail");
const dotenv = require("dotenv");
dotenv.config();

// SendGrid API Key Setup
if (process.env.API_KEY) {
  sgMail.setApiKey(process.env.API_KEY);
} else {
  console.warn("⚠️ SendGrid API Key not found in .env");
}

// Route for getting a user's wishlist
router.get("/:userId/wishlist", async (req, res, next) => {
  const id = req.params.userId;
  try {
    const wishlist = await Users.find({ _id: id }, { wishlist: 1 });
    res.status(200).send(wishlist);
  } catch (err) {
    console.log(err);
    res.status(400).send();
  }
});

// Route for updating a user's wishlist
router.patch("/:userId/wishlist", async (req, res, next) => {
  const id = req.params.userId;
  const item = req.body;
  try {
    const newItem = await Users.findOneAndUpdate(
      { _id: id },
      {
        $push: {
          wishlist: item,
        },
      },
      { new: true }
    );
    res.status(200).send(newItem);
  } catch (err) {
    console.log(err);
    res.status(400).send();
  }
});

// Route for deleting a user's wishlist
router.delete("/:userId/wishlist", async (req, res, next) => {
  const id = req.params.id;
  try {
    await Users.findOneAndUpdate(
      { _id: id },
      {
        $set: {
          wishlist: [],
        },
      }
    );
    res.status(200).send();
  } catch (err) {
    console.log(err);
    res.status(400).send();
  }
});

// Route for sending an email (Order Confirmation)
router.post("/mail", async function (req, res, next) {
  try {
    const userObject = req.body.user;
    const orderInfo = req.body.orderInfo;

    const listItems = orderInfo.map(
      (order) =>
        `<li>${order.productDetails.name} : ₹${parseFloat(
          order.productDetails.price * order.productDetails.quantity
        ).toFixed(2)}</li>`
    );

    const message = {
      from: "eshitasharma0804@gmail.com",
      to: userObject.useremail,
      subject: "Order Confirmation",
      text: `Hello ${userObject.firstname} from E-Commerce Team`,
      html: `
        <div>
          <h4>Hello ${userObject.firstname},</h4>
          <h3>Your Order Summary:</h3>
          <ol>${listItems.join("")}</ol>
          <h4>Delivering to: ${userObject.address}</h4>
          <br/>
          <h4>Thank you for shopping with us!</h4>
          <p>– E-Commerce Team</p>
        </div>`,
    };

    // Send the email using SendGrid
    if (process.env.API_KEY) {
      await sgMail.send(message);
      res.status(200).send("✅ Email Sent Successfully");
    } else {
      console.warn("❌ SendGrid API Key not found, skipping email sending.");
      res.status(200).send("⚠️ Email not sent: API key missing.");
    }
  } catch (e) {
    console.error("📨 Email sending error:", e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
