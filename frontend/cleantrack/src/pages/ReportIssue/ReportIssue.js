import React, { useState } from "react";
import "./ReportIssue.css";
import { createComplaint } from "../../api/complaint";
import { generateComplaint } from "../../api/autoComplaint"; // ✅ Hugging Face backend endpoint

function ReportIssue({ onCancel }) {
  const [form, setForm] = useState({
    title: "",
    category: "",
    priority: "Medium",
    location: null,
    address: "",
    description: "",
    photos: [],
  });

  const [aiComplaint, setAiComplaint] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  // ✅ Handle form field updates
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ✅ Get user's current location
  const handleGetLocation = () => {
    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        try {
          const res = await fetch(
            `https://api.geoapify.com/v1/geocode/reverse?lat=${coords.lat}&lon=${coords.lng}&apiKey=dc3235ae300d4ebabae513b7b78027ac`
          );
          const data = await res.json();
          let addressText = "Address not found";
          if (data.features && data.features.length > 0) {
            addressText = data.features[0].properties.formatted;
          }
          setForm((prev) => ({
            ...prev,
            location: coords,
            address: addressText,
          }));
        } catch (error) {
          alert("Error fetching address: " + error.message);
        } finally {
          setLocationLoading(false);
        }
      },
      (err) => {
        alert("Failed to get location: " + err.message);
        setLocationLoading(false);
      },
      { enableHighAccuracy: true }
    );
  };

  // ✅ Handle file upload
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setForm({ ...form, photos: [...form.photos, ...files] });
  };

  // ✅ AI Complaint Generator - Uses backend Hugging Face integration
  const handleGenerateComplaint = async () => {
    if (!form.category || !form.address) {
      alert("Please select category and get your current location first.");
      return;
    }

    try {
      setLoadingAI(true);
      const response = await generateComplaint({
        category: form.category,
        location: form.address,
      });

      setAiComplaint(response.complaint || "No response received from AI");
    } catch (error) {
      console.error("AI generation error:", error);
      alert("Failed to generate complaint via AI");
    } finally {
      setLoadingAI(false);
    }
  };

  // ✅ Submit handler - Sends complaint to backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.location) {
      alert("Please get your current location before submitting.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("category", form.category);
      formData.append("priority", form.priority);
      formData.append("address", form.address);
      formData.append("description", aiComplaint || form.description);
      formData.append("location[lat]", form.location.lat);
      formData.append("location[lng]", form.location.lng);

      if (form.photos.length > 0) {
        formData.append("image", form.photos[0]);
      }

      await createComplaint(formData);
      alert("✅ Issue submitted successfully!");
      onCancel();
    } catch (error) {
      console.error("❌ Error submitting complaint:", error);
      alert("Failed to submit complaint");
    }
  };

  return (
    <div className="report-container">
      <h2>Report an Issue</h2>
      <p>Help make your community better by reporting civic issues</p>

      <form className="report-form" onSubmit={handleSubmit}>
        {/* Title */}
        <div className="form-group">
          <label>Issue Title *</label>
          <input
            type="text"
            name="title"
            placeholder="Brief description of the issue"
            value={form.title}
            onChange={handleChange}
            required
          />
        </div>

        {/* Category */}
        <div className="form-group">
          <label>Category *</label>
          <select name="category" value={form.category} onChange={handleChange} required>
            <option value="">Select category</option>
            <option value="Road">Road</option>
            <option value="Garbage">Garbage</option>
            <option value="Water">Water</option>
            <option value="Electricity">Electricity</option>
          </select>
        </div>

        {/* Priority */}
        <div className="form-group">
          <label>Priority</label>
          <select name="priority" value={form.priority} onChange={handleChange}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </div>

        {/* Location */}
        <div className="form-group">
          <label>Location *</label>
          <button
            type="button"
            className="location-btn"
            onClick={handleGetLocation}
          >
            {locationLoading ? "Getting Location..." : "📍 Get Current Location"}
          </button>

          {form.location && (
            <>
              <p className="location-text">📍 {form.address}</p>
              <iframe
                title="map"
                width="100%"
                height="250"
                frameBorder="0"
                style={{ border: 0 }}
                src={`https://maps.google.com/maps?q=${form.location.lat},${form.location.lng}&z=15&output=embed`}
                allowFullScreen
              ></iframe>
            </>
          )}
        </div>

        {/* Description + AI Generator */}
        <div className="form-group">
          <label>Description *</label>
          <textarea
            name="description"
            placeholder="Describe the issue briefly..."
            value={form.description}
            onChange={handleChange}
            required
          ></textarea>

          <button
            type="button"
            onClick={handleGenerateComplaint}
            className="ai-generate-btn"
            disabled={loadingAI}
          >
            {loadingAI ? "Generating..." : "✨ Generate Formal Complaint Letter"}
          </button>
        </div>

        {/* AI Output */}
        {aiComplaint && (
          <div className="form-group ai-output">
            <label>AI-Generated Complaint Letter</label>
            <textarea
              value={aiComplaint}
              onChange={(e) => setAiComplaint(e.target.value)}
              rows="10"
            ></textarea>
          </div>
        )}

        {/* Photos */}
        <div className="form-group">
          <label>Photos</label>
          <input type="file" accept="image/*" multiple onChange={handleFileChange} />
          <div className="photo-preview">
            {form.photos.map((file, index) => (
              <img
                key={index}
                src={URL.createObjectURL(file)}
                alt="Preview"
                className="preview-img"
              />
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="form-actions">
          <button type="button" onClick={onCancel} className="cancel-btn">
            Cancel
          </button>
          <button type="submit" className="submit-btn" disabled={!form.location}>
            Submit Report
          </button>
        </div>
      </form>
    </div>
  );
}

export default ReportIssue;
