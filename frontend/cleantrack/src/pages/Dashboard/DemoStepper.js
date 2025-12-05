import React, { useState } from "react";
import "./DemoStepper.css";

const steps = [
  {
    title: "Capture Issue",
    description: "Take a photo of the problem area for reporting.",
    image: "https://via.placeholder.com/150"
  },
  {
    title: "Report & Describe",
    description: "Add location details and description to your report.",
    image: "https://via.placeholder.com/150"
  },
  {
    title: "Track Progress",
    description: "Follow the status of your report in real-time.",
    image: "https://via.placeholder.com/150"
  },
  {
    title: "Get Resolution",
    description: "Receive confirmation once the issue is resolved.",
    image: "https://via.placeholder.com/150"
  }
];

const DemoStepper = () => {
  const [currentStep, setCurrentStep] = useState(0);

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div className="demo-stepper-container">
      {/* Progress Bar */}
      <div className="progressbar">
        {steps.map((_, index) => (
          <div key={index} className="progress-step">
            <div
              className={`circle ${
                index <= currentStep ? "active" : ""
              }`}
            >
              {index + 1}
            </div>
            {index < steps.length - 1 && (
              <div
                className={`line ${
                  index < currentStep ? "filled" : ""
                }`}
              ></div>
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="step-content">
        <h2>{steps[currentStep].title}</h2>
        <p>{steps[currentStep].description}</p>
        <img src={steps[currentStep].image} alt="step" />

        <div className="btn-group">
          {/* Previous button only visible after step 0 */}
          {currentStep > 0 && (
            <button className="btn-prev" onClick={prevStep}>
              Previous
            </button>
          )}

          {/* Next or Submit button */}
          {currentStep < steps.length - 1 ? (
            <button className="btn-next" onClick={nextStep}>
              Next
            </button>
          ) : (
            <button className="btn-submit">Submit Report</button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DemoStepper;
