import React, { useState } from "react";
import "./ReportIssue.css";
import { createComplaint, checkDuplicateComplaint, supportComplaint, analyzeComplaintImage } from "../../api/complaint";
import { generateComplaint } from "../../api/autoComplaint"; 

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
  const [duplicateData, setDuplicateData] = useState(null);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [showFullDetails, setShowFullDetails] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [supporting, setSupporting] = useState(false);
  
  const [aiAnalysisStatus, setAiAnalysisStatus] = useState("idle"); 
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [aiErrorMsg, setAiErrorMsg] = useState("");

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

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    const file = files[0];
    
    const validMimeTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validMimeTypes.includes(file.type)) {
      alert("Invalid file type. Only JPEG, PNG, and WEBP are supported.");
      return;
    }
    const MAX_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      alert("File is too large. Maximum size is 5MB.");
      return;
    }

    setForm({ ...form, photos: [...form.photos, ...files] });

    setAiAnalysisStatus("analyzing");
    setAiSuggestion(null);
    setAiErrorMsg("");

    try {
      const formData = new FormData();
      formData.append("image", file);
      
      const analysisData = await analyzeComplaintImage(formData);
      
      setAiSuggestion(analysisData);
      setAiAnalysisStatus("success");

      if (analysisData.confidence >= 75) {
        setForm((prev) => {
          const isPristine = !prev.title; 
          return {
            ...prev,
            category: prev.category || analysisData.category,
            priority: isPristine ? analysisData.severity : prev.priority,
            title: prev.title || analysisData.suggestedTitle,
            description: prev.description || analysisData.suggestedDescription,
          };
        });
      } else {
        setAiErrorMsg("AI confidence is too low to auto-fill. Please complete manually.");
      }
    } catch (error) {
      console.error("AI Analysis Error Details:", error.response?.data || error.message);
      setAiAnalysisStatus("error");
      setAiErrorMsg("AI couldn't identify the issue confidently. Please complete the form manually.");
    }
  };

  const applyAiSuggestions = () => {
    if (window.confirm("Overwrite current form fields with AI suggestions?")) {
      setForm((prev) => ({
        ...prev,
        category: aiSuggestion.category,
        priority: aiSuggestion.severity,
        title: aiSuggestion.suggestedTitle,
        description: aiSuggestion.suggestedDescription,
      }));
    }
  };

  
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

  
  const handleSupportComplaint = async () => {
    if (!duplicateData || !duplicateData.complaintId) return;
    try {
      setSupporting(true);
      await supportComplaint(duplicateData.complaintId);
      alert("✅ Thank you! You have supported this complaint.");
      setShowDuplicateModal(false);
      onCancel();
    } catch (error) {
      console.error("❌ Error supporting complaint:", error);
      const msg = error.response?.data?.message || "Failed to support complaint";
      alert(msg);
    } finally {
      setSupporting(false);
    }
  };

  
  const handleSubmit = async (e, bypassCheck = false) => {
    if (e) e.preventDefault();
    if (!form.location) {
      alert("Please get your current location before submitting.");
      return;
    }

    if (!bypassCheck) {
      try {
        setSubmitting(true);
        const dupCheckPayload = {
          title: form.title,
          description: aiComplaint || form.description,
          category: form.category,
          lat: form.location.lat,
          lng: form.location.lng,
          address: form.address,
        };
        const dupResponse = await checkDuplicateComplaint(dupCheckPayload);
        setSubmitting(false);

        if (dupResponse.duplicate) {
          setDuplicateData(dupResponse);
          setShowDuplicateModal(true);
          return;
        }
      } catch (error) {
        console.error("⚠️ Duplicate check failed, continuing submission:", error);
        setSubmitting(false);
      }
    }

    try {
      setSubmitting(true);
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
      if (aiSuggestion) {
        formData.append("aiAnalysis", JSON.stringify(aiSuggestion));
      }

      await createComplaint(formData);
      alert("✅ Issue submitted successfully!");
      onCancel();
    } catch (error) {
      console.error("❌ Error submitting complaint:", error);
      alert("Failed to submit complaint");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="report-container">
      <h2>Report an Issue</h2>
      <p>Help make your community better by reporting civic issues</p>

      <form className="report-form" onSubmit={handleSubmit}>
        {}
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

        {}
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

        {}
        <div className="form-group">
          <label>Priority</label>
          <select name="priority" value={form.priority} onChange={handleChange}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </div>

        {}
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

        {}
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

        {}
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

        {}
        <div className="form-group">
          <label>Photos (AI Analysis automatically triggers on upload)</label>
          <input type="file" accept="image/*" multiple onChange={handleFileChange} />
          
          {aiAnalysisStatus === "analyzing" && (
            <div className="ai-loading-indicator">
              <span className="spinner"></span> ✨ Analyzing image with AI...
            </div>
          )}

          {aiAnalysisStatus === "error" && (
            <div className="ai-error-box">
              ⚠️ {aiErrorMsg}
            </div>
          )}

          {aiAnalysisStatus === "success" && aiSuggestion && (
            <div className="ai-suggestion-card">
              <div className="ai-suggestion-header">
                <h4>✨ AI Image Analysis</h4>
                <div className="ai-badges">
                  <span className={`ai-badge ${aiSuggestion.confidence >= 75 ? "badge-high" : "badge-low"}`}>
                    {aiSuggestion.confidence}% Confidence
                  </span>
                  <span className={`ai-badge severity-${aiSuggestion.severity.toLowerCase()}`}>
                    {aiSuggestion.severity}
                  </span>
                </div>
              </div>
              <div className="ai-suggestion-body">
                <p><strong>Category:</strong> {aiSuggestion.category}</p>
                <p><strong>Department:</strong> {aiSuggestion.department}</p>
                <p><strong>Reasoning:</strong> {aiSuggestion.reason}</p>
              </div>
              {aiSuggestion.confidence < 75 && (
                <div className="ai-warning-box">
                  ⚠️ AI confidence is too low to auto-fill. Please complete manually.
                </div>
              )}
              {aiSuggestion.confidence >= 75 && form.title && (
                <button type="button" className="ai-apply-btn" onClick={applyAiSuggestions}>
                  🔄 Overwrite Form with AI Data
                </button>
              )}
            </div>
          )}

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

        {}
        <div className="form-actions">
          <button type="button" onClick={onCancel} className="cancel-btn">
            Cancel
          </button>
          <button type="submit" className="submit-btn" disabled={!form.location || submitting}>
            {submitting ? "Submitting..." : "Submit Report"}
          </button>
        </div>
      </form>

      {}
      {showDuplicateModal && duplicateData && (
        <div className="modal-overlay duplicate-modal-overlay">
          <div className="modal-box duplicate-modal-box">
            <button
              type="button"
              className="modal-close"
              onClick={() => {
                setShowDuplicateModal(false);
                setDuplicateData(null);
                setShowFullDetails(false);
              }}
            >
              ×
            </button>
            <h2 className="dup-modal-header">⚠️ A similar complaint already exists</h2>
            <p className="dup-modal-intro">
              Our AI duplicate system detected a very similar active issue reported nearby.
            </p>

            <div className="duplicate-card-info">
              {duplicateData.complaint.imageUrl ? (
                <img
                  src={duplicateData.complaint.imageUrl}
                  alt="Existing Complaint"
                  className="duplicate-modal-image"
                />
              ) : (
                <div className="duplicate-no-image">📸 No image attached</div>
              )}

              <div className="duplicate-modal-details">
                <h3 className="duplicate-title">{duplicateData.complaint.title}</h3>
                <div className="detail-grid">
                  <span><strong>Category:</strong> {duplicateData.complaint.category}</span>
                  <span>
                    <strong>Status:</strong>{" "}
                    <span
                      className={`status-badge status-${duplicateData.complaint.status
                        .replace(" ", "-")
                        .toLowerCase()}`}
                    >
                      {duplicateData.complaint.status}
                    </span>
                  </span>
                  <span><strong>Supporters:</strong> {duplicateData.complaint.supportCount || 0}</span>
                  <span><strong>Similarity Match:</strong> {(duplicateData.combinedSimilarity * 100).toFixed(0)}%</span>
                  <span><strong>Reported Date:</strong> {new Date(duplicateData.complaint.createdAt).toLocaleDateString()}</span>
                </div>
                {duplicateData.matchDetails && duplicateData.matchDetails.length > 0 && (
                  <div className="duplicate-match-reasons" style={{ marginTop: "12px", borderTop: "1px dashed #cbd5e1", paddingTop: "8px" }}>
                    <p style={{ margin: "0 0 4px 0", fontSize: "0.85rem", fontWeight: "700", color: "#475569" }}>
                      Matched because:
                    </p>
                    <ul style={{ margin: 0, paddingLeft: "10px", listStyle: "none", fontSize: "0.85rem", color: "#475569", lineHeight: "1.4" }}>
                      {duplicateData.matchDetails.map((reason, idx) => (
                        <li key={idx}>• {reason}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <p className="duplicate-address" style={{ marginTop: "12px" }}>📍 {duplicateData.complaint.address}</p>
              </div>
            </div>

            {showFullDetails && (
              <div className="duplicate-expanded-details">
                <hr />
                <p className="expanded-desc"><strong>Description:</strong> {duplicateData.complaint.description}</p>
                <div className="expanded-buttons">
                  <button
                    type="button"
                    className="map-link-btn"
                    onClick={() =>
                      window.open(
                        `https://www.google.com/maps?q=${duplicateData.complaint.location.lat},${duplicateData.complaint.location.lng}`,
                        "_blank"
                      )
                    }
                  >
                    🗺️ Open in Google Maps
                  </button>
                </div>
              </div>
            )}

            <div className="duplicate-actions">
              <button
                type="button"
                className="btn-support"
                onClick={handleSupportComplaint}
                disabled={supporting}
              >
                {supporting ? "Supporting..." : "Support Existing Complaint"}
              </button>
              <button
                type="button"
                className="btn-details"
                onClick={() => setShowFullDetails(!showFullDetails)}
              >
                {showFullDetails ? "Hide Description" : "View Complaint Details"}
              </button>
              <button
                type="button"
                className="btn-force"
                onClick={() => {
                  setShowDuplicateModal(false);
                  handleSubmit(null, true);
                }}
              >
                Create New Complaint Anyway
              </button>
              <button
                type="button"
                className="btn-cancel"
                onClick={() => {
                  setShowDuplicateModal(false);
                  setDuplicateData(null);
                  setShowFullDetails(false);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ReportIssue;
