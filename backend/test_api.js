const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

async function run() {
  try {
    const token = jwt.sign({ id: 'dummy', role: 'user' }, process.env.JWT_SECRET);
    
    // create a dummy 1x1 png image
    const imgBuffer = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg==", "base64");
    fs.writeFileSync('dummy.png', imgBuffer);

    const form = new FormData();
    form.append('image', fs.createReadStream('dummy.png'));

    console.log("Sending request...");
    const res = await axios.post('http://localhost:5000/api/ai/analyze-image', form, {
      headers: {
        ...form.getHeaders(),
        Authorization: `Bearer ${token}`
      }
    });

    console.log("SUCCESS:", res.data);
  } catch (err) {
    if (err.response) {
      console.error("ERROR RESPONSE DATA:", err.response.data);
      console.error("STATUS:", err.response.status);
    } else {
      console.error("ERROR:", err.message);
    }
  }
}
run();
