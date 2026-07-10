
const Complaint = require("../models/Complaint");

let extractor = null;

async function getExtractor() {
  if (!extractor) {
    try {
      const { pipeline } = await import("@xenova/transformers");
      extractor = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
    } catch (err) {
      console.error("❌ Failed to initialize @xenova/transformers pipeline:", err);
      throw err;
    }
  }
  return extractor;
}

function getRichText(category, title, description, address) {
  return `Category: ${category || ""} | Title: ${title || ""} | Description: ${description || ""} | Location: ${address || ""}`;
}

async function generateEmbedding(text) {
  try {
    const pipelineInstance = await getExtractor();
    const output = await pipelineInstance(text, { pooling: "mean", normalize: true });
    return Array.from(output.data);
  } catch (error) {
    console.error("⚠️ Error generating embedding, will use bag-of-words fallback:", error.message || error);
    return null;
  }
}

function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3; 
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) *
      Math.cos(phi2) *
      Math.sin(deltaLambda / 2) *
      Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; 
}

function calculateCosineSimilarity(v1, v2) {
  if (!v1 || !v2 || v1.length !== v2.length) return 0;
  let dotProduct = 0;
  for (let i = 0; i < v1.length; i++) {
    dotProduct += v1[i] * v2[i];
  }
  return dotProduct;
}

function getCosineSimilarityFallback(text1, text2) {
  const getWords = (t) => (t || "").toLowerCase().match(/\b\w+\b/g) || [];
  const words1 = getWords(text1);
  const words2 = getWords(text2);

  const freq1 = {};
  const freq2 = {};
  const allWords = new Set([...words1, ...words2]);

  words1.forEach((w) => (freq1[w] = (freq1[w] || 0) + 1));
  words2.forEach((w) => (freq2[w] = (freq2[w] || 0) + 1));

  let dotProduct = 0;
  let sumSq1 = 0;
  let sumSq2 = 0;

  for (const word of allWords) {
    const val1 = freq1[word] || 0;
    const val2 = freq2[word] || 0;
    dotProduct += val1 * val2;
    sumSq1 += val1 * val1;
    sumSq2 += val2 * val2;
  }

  if (sumSq1 === 0 || sumSq2 === 0) return 0;
  return dotProduct / (Math.sqrt(sumSq1) * Math.sqrt(sumSq2));
}

/**
 * Checks for duplicates of a proposed complaint amongst active complaints in MongoDB.
 */
async function checkDuplicate({ title, description, category, lat, lng, address }) {
  try {
    const newLat = parseFloat(lat);
    const newLng = parseFloat(lng);

    if (isNaN(newLat) || isNaN(newLng)) {
      throw new Error("Invalid location coordinates provided for duplicate check");
    }

    
    
    let complaintsWithinRadius = [];
    try {
      complaintsWithinRadius = await Complaint.find({
        category,
        status: { $in: ["Pending", "In Progress"] },
        locationPoint: {
          $near: {
            $geometry: {
              type: "Point",
              coordinates: [newLng, newLat], 
            },
            $maxDistance: 1000, 
          },
        },
      });

      
      complaintsWithinRadius.forEach((comp) => {
        comp.distanceMeters = calculateHaversineDistance(
          newLat,
          newLng,
          comp.location.lat,
          comp.location.lng
        );
      });
    } catch (geoError) {
      console.warn("⚠️ MongoDB geospatial query failed (likely building 2dsphere index). Using in-memory Haversine fallback:", geoError.message);
      
      const activeComplaints = await Complaint.find({
        category,
        status: { $in: ["Pending", "In Progress"] },
      });

      complaintsWithinRadius = activeComplaints.filter((comp) => {
        if (!comp.location || isNaN(comp.location.lat) || isNaN(comp.location.lng)) return false;
        const distance = calculateHaversineDistance(newLat, newLng, comp.location.lat, comp.location.lng);
        comp.distanceMeters = distance;
        return distance <= 1000;
      });
    }

    if (complaintsWithinRadius.length === 0) {
      return { duplicate: false };
    }

    
    const newRichText = getRichText(category, title, description, address);
    const newEmbedding = await generateEmbedding(newRichText);

    let highestMatch = null;
    let highestScore = -1;
    let bestTextSim = 0;
    let bestLocSim = 0;
    let bestDist = 0;

    
    for (const comp of complaintsWithinRadius) {
      const compRichText = getRichText(comp.category, comp.title, comp.description, comp.address);
      let compEmbedding = comp.embedding;

      
      if (newEmbedding && (!compEmbedding || compEmbedding.length === 0)) {
        console.log(`💾 Embedding missing for complaint "${comp.title}". Generating and caching...`);
        compEmbedding = await generateEmbedding(compRichText);
        if (compEmbedding && compEmbedding.length > 0) {
          await Complaint.findByIdAndUpdate(comp._id, { embedding: compEmbedding });
          comp.embedding = compEmbedding;
        }
      }

      let textSimilarity = 0;
      if (newEmbedding && compEmbedding && compEmbedding.length > 0) {
        textSimilarity = calculateCosineSimilarity(newEmbedding, compEmbedding);
      } else {
        
        textSimilarity = getCosineSimilarityFallback(newRichText, compRichText);
      }

      
      const locationSimilarity = Math.max(0, 1 - comp.distanceMeters / 1000);

      
      const combinedSimilarity = 0.7 * textSimilarity + 0.3 * locationSimilarity;

      if (combinedSimilarity > highestScore) {
        highestScore = combinedSimilarity;
        highestMatch = comp;
        bestTextSim = textSimilarity;
        bestLocSim = locationSimilarity;
        bestDist = comp.distanceMeters;
      }
    }

    
    if (highestMatch && highestScore >= 0.80) {
      const confidenceDesc = highestScore >= 0.90 ? "High" : highestScore >= 0.85 ? "Moderate-High" : "Moderate";
      
      const matchDetails = [
        "Same category",
        bestTextSim >= 0.85 ? "Highly similar description" : "Similar description",
        `${Math.round(bestDist)} meters away`,
        `Confidence: ${confidenceDesc}`,
      ];

      return {
        duplicate: true,
        complaintId: highestMatch._id,
        textSimilarity: parseFloat(bestTextSim.toFixed(4)),
        locationSimilarity: parseFloat(bestLocSim.toFixed(4)),
        combinedSimilarity: parseFloat(highestScore.toFixed(4)),
        distanceMeters: Math.round(bestDist),
        matchDetails, 
        complaint: highestMatch,
      };
    }

    return { duplicate: false };
  } catch (error) {
    console.error("❌ Error in DuplicateService checkDuplicate:", error);
    return { duplicate: false, error: error.message };
  }
}

module.exports = {
  checkDuplicate,
  generateEmbedding,
  getRichText,
  calculateHaversineDistance,
  calculateCosineSimilarity,
};
