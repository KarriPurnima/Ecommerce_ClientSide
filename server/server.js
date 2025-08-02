const express = require('express');
const nodemailer = require('nodemailer');
const dotenv = require('dotenv');
const bodyParser = require('body-parser');

// Load environment variables
dotenv.config();

// Initialize the app
const app = express();
app.use(bodyParser.json());

// Create a transporter using SMTP (using Gmail as an example)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER, // Your email address
    pass: process.env.EMAIL_PASS, // Your app password
  },
});

// Function to send email
const sendEmail = (to, subject, text, html) => {
  const mailOptions = {
    from: process.env.EMAIL_USER, // sender address
    to: to, // receiver address
    subject: subject, // Subject line
    text: text, // plain text body
    html: html, // html body
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.log('Error sending email:', error);
    } else {
      console.log('Email sent: ' + info.response);
    }
  });
};

// Example POST route to send an order confirmation email
app.post('/order-confirmation', (req, res) => {
  const { user, orderInfo } = req.body;
  const listItems = orderInfo.map(
    (order) =>
      `<li>${order.productDetails.name}: ${parseFloat(
        order.productDetails.price * order.productDetails.quantity
      ).toFixed(2)}</li>`
  );

  const message = {
    to: user.useremail,
    subject: 'Order Confirmation',
    text: `Hello ${user.firstname} from E-Commerce Team`,
    html: `
      <div>
        <h4>Hello ${user.firstname}</h4>
        <h3>Please confirm Your order!</h3>
        <ol>${listItems}</ol>
        <h4>Deliver to: ${user.address}</h4>
        <h4>Thank you for shopping with us!</h4>
        <h4>E-Commerce Team</h4>
      </div>`,
  };

  // Send the email
  sendEmail(message.to, message.subject, message.text, message.html);

  res.status(200).send('Email Sent');
});

// Start the server
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
