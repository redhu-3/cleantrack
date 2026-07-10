const cloudinary = require("cloudinary").v2;

cloudinary.config({
   cloud_name: "xxx",
  api_key: "CLOUDINARY_API_KEY",
  api_secret: "CLOUDINARY_SECRET",
});

module.exports = cloudinary;
