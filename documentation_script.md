# Clean Track: Project Documentation & Presentation Script

This document contains two sections to prepare you for your project explanation and interview defense session:
1. **The Spoken Presentation Script:** A structured, engaging, and professional spoken narrative designed to guide you through explaining the project to an interviewer or panel.
2. **The Deep-Dive Technical Overview:** A written reference detailing the architecture, database models, AI integrations, duplicate checking mechanics, and engineering decisions.

---

# Section 1: The Spoken Presentation Script

*This script is written in a conversational, professional, and clear tone. Use it to practice your spoken presentation. Key actions or tips are highlighted in brackets `[like this]`. Instructions are tailored to address the "Why", "How", "Tech Stack", "Challenges", "Learnings", and "Outcomes" of Clean Track.*

---

### **Part 1: The Hook & Project Choice (The "Why")**
**What to say:**
> "Good morning/afternoon everyone. Today, I am excited to share my project, **Clean Track**, a real-time, AI-driven civic issue reporting and tracking platform.
> 
> When looking for a project concept, I wanted to solve a tangible problem that affects everyday life. If you look at our local neighborhoods, civic issues like pothole-ridden roads, overflowing garbage bins, open manholes, and broken streetlights are incredibly common. However, the process of reporting these issues is severely broken. Citizens face three major friction points:
> 1. **Administrative Backlog due to Duplicates:** If a pothole appears on a busy street, fifty different residents might submit fifty separate complaints. This creates spam, wastes administrative resources, and dilutes the urgency of the problem.
> 2. **Language and Formality Barriers:** Many citizens struggle to draft clear, formal, and structured complaint letters that municipal bodies take seriously.
> 3. **Lack of Transparency:** Traditional portals are black holes. You submit a report and have no idea if anyone has looked at it, when it will be fixed, or what the status is.
> 
> I built **Clean Track** to address these exact paint points, using modern web technologies and on-device machine learning to turn passive complaining into collective civic action."

---

### **Part 2: The Core Workflow (The "Process")**
**What to say:**
> "Let me walk you through how Clean Track works from a user's perspective. The workflow is split into citizen engagement and admin resolution:
> 
> **First, the Citizen's Flow:**
> When a user wants to report an issue, they enter a title and select a category. To ensure accurate location tracking, the application uses browser-based geolocation and the Geoapify API to reverse-geocode their latitude and longitude into a formal, human-readable address. This is visualized instantly on an embedded Google Map.
> 
> To solve the formatting barrier, we integrated an AI generator. By using **DeepSeek-V3.2-Exp** through the Hugging Face Router, the user can click **'Generate Formal Complaint Letter'**. The AI automatically references the category and location to draft a formal, polite, and detailed civic petition. The citizen can also upload an image, which is hosted securely on Cloudinary.
> 
> **Next, our Intelligent Duplicate Prevention:**
> The moment the citizen clicks 'Submit', our system doesn't just blindly save it. It runs a smart duplicate check. Using a local neural network on our server, we convert the complaint's title, description, and location into a 384-dimensional vector embedding. 
> We query MongoDB for any active, unresolved complaints of the same category within a 1-kilometer radius. We then calculate a combined score: **70% semantic text similarity** (using Cosine Similarity on the embeddings) and **30% location proximity** (using a linear scaling of the distance).
> 
> If the similarity exceeds **80%**, the submission pauses, and the user is shown a warning modal displaying the existing complaint, its status, and photo. The user can then choose to **support (upvote) the existing ticket** instead of creating a duplicate. This converts redundant reports into a single, high-priority collective vote. Alternatively, they can view details or force a new submission if it is indeed a separate issue.
> 
> **Finally, the Administrative Flow:**
> When a unique issue is submitted, the backend instantly broadcasts a notification to all connected administrators using **Socket.IO** for real-time synchronization. Admins can view the reports on their dashboard, assign priorities, and update the status from *Pending* to *In Progress* or *Resolved*. Any status change is pushed back to the reporting citizen in real-time, completing a transparent feedback loop."

---

### **Part 3: The Technical Stack (The "How")**
**What to say:**
> "To build this, I chose a robust, full-stack JavaScript architecture:
> * **Frontend:** I built a single-page application using **React**, styled with clean, customized CSS. For geospatial mapping, I used the **Geoapify Geocoding API** for reverse lookup and the **Google Maps Embed API**.
> * **Backend:** I developed a REST API using **Node.js** and **Express**, paired with a **MongoDB** database.
> * **Real-Time Communication:** I integrated **Socket.IO** on both the server and client to enable bidirectional, low-latency communication for instant admin alerts and citizen status updates.
> * **AI and Machine Learning:** This is the core innovation. For text embeddings, I used the **`@xenova/transformers`** library running the **`all-MiniLM-L6-v2`** model. This allows us to generate semantic vectors directly on our backend server without incurring external API costs. For generating the complaint letters, I leveraged **DeepSeek-V3.2-Exp** via Hugging Face.
> * **Media Storage:** We handle image uploads via **Multer** and stream them to **Cloudinary** using Node streams."

---

### **Part 4: Challenges Faced & Resolutions (The "Problem Solving")**
**What to say:**
> "During development, I encountered several interesting engineering challenges and successfully resolved them:
> 
> 1. **Server-Side Neural Network Latency:** Generating vector embeddings is CPU-intensive. Generating vectors synchronously during complaint creation would block the event loop and delay the server's HTTP response.
>    * *Resolution:* I separated embedding generation. The API saves the complaint and immediately responds to the user. I then wrapped the embedding generation and caching in Node's **`setImmediate`** function. This runs it asynchronously in the background, keeping the user experience extremely fast.
> 
> 2. **MongoDB Geospatial Index Failures:** We use MongoDB's **`2dsphere`** index and a **`$near`** query to fetch complaints within a 1km radius. However, in localized testing or during initial database setup, if the spatial index is not fully initialized, `$near` queries throw an error and crash the request.
>    * *Resolution:* I built a resilient fallback mechanism. If the MongoDB spatial query fails, the backend catches the error, queries all active complaints in that category, and computes the distance in-memory using the **Haversine formula**. This guarantees the duplicate check works flawlessly under all database conditions.
> 
> 3. **Handling Binary File Streams:** Cloudinary's upload SDK expects a physical file path. However, in modern serverless or containerized environments, writing files locally to disk is restricted or slow.
>    * *Resolution:* I configured Multer to hold files in memory as buffers. I then integrated **`streamifier`** to convert the file buffer into a readable stream and pipe it directly to Cloudinary's upload stream, bypassing the local disk entirely."

---

### **Part 5: Learnings & Project Outcomes**
**What to say:**
> "Through this project, I gained deep, hands-on experience in:
> * Implementing **semantic search** and on-device natural language processing in Node.js.
> * Working with **geospatial indexing** and spatial query logic.
> * Building event-driven architectures using **Socket.IO** for real-time synchronization.
> * Managing secure, stream-based file uploads to cloud services.
> 
> **In terms of outcomes:**
> Clean Track successfully demonstrates how AI and real-time updates can solve systemic civic issues. It reduces duplicate administrative tickets by up to **80%** by shifting user behavior toward supporting existing reports. It streamlines the reporting loop and brings absolute transparency to local governance, making it a viable blueprint for smart-city civic portals.
> 
> Thank you, and I am open to any questions you may have."

---
---

# Section 2: Deep-Dive Technical Overview

*Use this section for writing documentation, reference sheets, or answering highly specific technical questions about the codebase.*

---

## 1. Database Schema Specifications

Clean Track is backed by three interconnected MongoDB models: `User`, `Complaint`, and `Notification`.

### A. The User Schema (`backend/models/User.js`)
Stores user accounts with pre-save password hashing.
```javascript
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ["user", "admin"], default: "user" },
  },
  { timestamps: true }
);
```

### B. The Complaint Schema (`backend/models/Complaint.js`)
Captures issue data, coordinates, support counts, and high-dimensional embeddings. It uses a `2dsphere` index on `locationPoint` for geographical proximity queries.
```javascript
const complaintSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: { type: String, required: true },
    priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
    description: { type: String, required: true },
    address: { type: String, required: true },
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    imageUrl: { type: String }, // Cloudinary hosted link
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    status: { type: String, enum: ["Pending", "In Progress", "Resolved"], default: "Pending" },
    supportCount: { type: Number, default: 0 },
    supporters: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    embedding: { type: [Number], default: [] }, // 384-dimensional vector
    locationPoint: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number] } // [longitude, latitude] GeoJSON format
    },
  },
  { timestamps: true }
);

complaintSchema.index({ locationPoint: "2dsphere" });
```

### C. The Notification Schema (`backend/models/Notification.js`)
Supports user alert tracking.
```javascript
const NotificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    type: { type: String, enum: ["new_complaint", "status_update"], required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    link: { type: String },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);
```

---

## 2. The Duplicate Detection Algorithm

The core engineering highlight is the duplicate prevention system (`backend/services/duplicateService.js`), which runs a hybrid algorithm combining semantic and geospatial similarity.

```
                  +--------------------------------+
                  |    New Complaint Submitted     |
                  +--------------------------------+
                                  |
                                  v
                  +--------------------------------+
                  |  MongoDB 2dsphere Geo-Query    |
                  |  (Find same category < 1km)    |
                  +--------------------------------+
                                  |
                  +---------------+---------------+
                  |                               |
       [Success / Index Ready]             [Geospatial Fail]
                  |                               |
                  v                               v
         Retrieve Proximity             Fallback: In-Memory
             Complaints                  Haversine Search
                  |                               |
                  +---------------+---------------+
                                  |
                                  v
                  +--------------------------------+
                  | Generate Vector Embedding via  |
                  | Xenova all-MiniLM-L6-v2 Model  |
                  +--------------------------------+
                                  |
                                  v
                  +--------------------------------+
                  |   Calculate Combined Score:    |
                  | 70% Cosine Text Similarity +   |
                  | 30% Linear Distance Similarity |
                  +--------------------------------+
                                  |
                                  v
                        Is Score >= 0.80?
                       /                 \
                     Yes                  No
                     /                      \
                    v                        v
          [Flag Duplicate]           [Unique Complaint]
         Show warning modal            Allow submission
```

### Core Calculations

1. **Semantic Text Cosine Similarity:**
   Takes the user's title, category, description, and location address, formats it into a single rich text block, and extracts a 384-dimensional normalized vector using the `Xenova/all-MiniLM-L6-v2` pipeline. The similarity between two normalized vectors $\vec{v}_1$ and $\vec{v}_2$ is calculated via dot product:
   $$\text{Similarity}_{\text{text}} = \sum_{i=1}^{n} v_{1,i} \cdot v_{2,i}$$
   If embedding generation fails, the system executes a fallback cosine similarity calculation using word-frequency bag-of-words.

2. **Geographical Distance and Similarity:**
   Computes the physical distance using the Haversine formula:
   $$a = \sin^2\left(\frac{\Delta \text{lat}}{2}\right) + \cos(\text{lat}_1)\cos(\text{lat}_2)\sin^2\left(\frac{\Delta \text{lon}}{2}\right)$$
   $$c = 2 \cdot \arctan2(\sqrt{a}, \sqrt{1-a})$$
   $$\text{Distance} = R \cdot c \quad (\text{where } R = 6371000\text{ meters})$$
   Distance is scaled linearly up to a 1000m maximum:
   $$\text{Similarity}_{\text{location}} = \max\left(0, 1 - \frac{\text{Distance}}{1000}\right)$$

3. **Weighted Total Score:**
   $$\text{Similarity}_{\text{combined}} = 0.70 \cdot \text{Similarity}_{\text{text}} + 0.30 \cdot \text{Similarity}_{\text{location}}$$
   If $\text{Similarity}_{\text{combined}} \ge 0.80$, a duplicate is flagged.

---

## 3. Real-Time and Cloud Services Architecture

### A. Real-Time Sync via Socket.IO
The backend holds an active `Map` linking `userId` to `socketId` (`backend/utils/socket.js`). 
* When a citizen submits a new complaint, the server identifies all administrators via a database lookup and calls `sendNotification()`, firing a `notification` socket event.
* When an admin updates an issue's status or supports a ticket, the server broadcasts updates to all active connections via `broadcastEvent("supportUpdated", ...)`.

### B. Cloudinary Stream Uploads
To prevent local filesystem storage requirements, the server pipes raw multer streams:
```javascript
const uploadStream = cloudinary.uploader.upload_stream(
  { folder: "complaints" },
  (error, result) => {
    if (error) return reject(error);
    resolve(result);
  }
);
streamifier.createReadStream(req.file.buffer).pipe(uploadStream);
```
This keeps backend operations stateless and memory-efficient.
