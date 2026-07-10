const dotenv = require("dotenv");
const connectDB = require("./config/db");
const Complaint = require("./models/Complaint");
const { checkDuplicate } = require("./services/duplicateService");

dotenv.config();

async function runVerification() {
  try {
    console.log("🔌 Connecting to MongoDB...");
    await connectDB();

    console.log("🧹 Cleaning up old verification complaints...");
    await Complaint.deleteMany({ title: /Verification Test/ });

    console.log("🏗️ Making sure MongoDB indexes are compiled...");
    
    await Complaint.syncIndexes();
    console.log("✅ MongoDB index compilation complete");

    
    console.log("📝 Creating test complaint...");
    const lat = 13.0850;
    const lng = 80.2100;

    const testComp = new Complaint({
      title: "Verification Test - Garbage Anna Nagar",
      category: "Garbage",
      priority: "Medium",
      description: "Overflowing trash bins near Anna Nagar Bus Stand",
      address: "Anna Nagar Bus Stand, Chennai",
      location: { lat, lng },
      locationPoint: {
        type: "Point",
        coordinates: [lng, lat] 
      },
      status: "Pending",
      embedding: []
    });

    const saved = await testComp.save();
    console.log(`✅ Test complaint created with ID: ${saved._id}`);

    
    await new Promise((resolve) => setTimeout(resolve, 2000));

    
    console.log("📡 Testing MongoDB geospatial $near query...");
    const matched = await Complaint.find({
      category: "Garbage",
      status: { $in: ["Pending", "In Progress"] },
      locationPoint: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [80.2105, 13.0852] 
          },
          $maxDistance: 1000
        }
      }
    });

    console.log(`🔍 Matches found within 1000m: ${matched.length}`);
    const verifiedMatch = matched.find((c) => c._id.toString() === saved._id.toString());
    if (!verifiedMatch) {
      throw new Error("Geospatial $near query failed to locate the newly created complaint within the search radius");
    }
    console.log("✅ MongoDB geospatial $near query successfully located target!");

    
    console.log("🧠 Testing checkDuplicate process...");
    const checkResult = await checkDuplicate({
      title: "Verification Test - Trash Pile Anna Nagar",
      description: "Huge pile of garbage at Anna Nagar Bus Stand",
      category: "Garbage",
      lat: 13.0852,
      lng: 80.2105,
      address: "Anna Nagar Bus Stand, Chennai"
    });

    console.log("Duplicate check result:", JSON.stringify(checkResult, null, 2));
    if (!checkResult.duplicate) {
      throw new Error("Duplicate check failed to identify semantic overlap");
    }

    console.log("✅ checkDuplicate successfully returned duplicate flag and match reasons");
    if (checkResult.matchDetails) {
      console.log("📜 Match Details Explanations:");
      checkResult.matchDetails.forEach((line) => console.log(`  • ${line}`));
    }

    
    await Complaint.deleteMany({ title: /Verification Test/ });
    console.log("🧹 Cleaned verification complaints from database");

    console.log("✨ All production improvements successfully verified! ✅");
    process.exit(0);
  } catch (error) {
    console.error("❌ Verification failed:", error);
    process.exit(1);
  }
}

runVerification();
