import React, { useState } from "react";
import YumYenta from "../assets/logos/YumYenta-forkandknife-light.svg"

interface RatingWithCommentProps {
  totalStars?: number;
  initialRating?: number;
  initialComment?: string;
  userPicture?: string;
  userName?: string;
  feedbackId: number; // Add feedbackId to props
  onFeedbackSubmit?: (feedback: { rating: number; comment: string }) => void;
  onFeedbackDelete?: () => void; // Callback for delete action
}

const RatingWithComment: React.FC<RatingWithCommentProps> = ({
  totalStars = 5,
  initialRating = 0,
  initialComment = "",
  userPicture = YumYenta,
  userName = "Anonymous",
  feedbackId,
  onFeedbackSubmit,
  onFeedbackDelete,
}) => {
  const [rating, setRating] = useState(initialRating);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState(initialComment);
  const [isEditable, setIsEditable] = useState(!initialComment);
  const [showDeleteButton, setShowDeleteButton] = useState(!!initialComment); // Show delete button after save

  const handleRatingClick = (value: number) => {
    if (isEditable) {
      setRating(value);
    }
  };

  const handleCommentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setComment(e.target.value);
  };

  const toggleEdit = () => {
    setIsEditable(true); // Enable editable mode
  };

  const saveFeedback = () => {
    if (onFeedbackSubmit) {
      onFeedbackSubmit({ rating, comment }); // Trigger save event
    }
    setIsEditable(false); // Disable editable mode
    setShowDeleteButton(true); // Show delete button after saving
  };

  const clearFeedback = () => {
    if (isEditable) {
      setRating(0);
      setComment("");
      setHoveredRating(0);
    }
  };

  const deleteFeedback = () => {
    if (onFeedbackDelete) {
      onFeedbackDelete(); // Trigger delete callback
    }
    setShowDeleteButton(false); // Hide delete button when deleted
  };

  return (
    <div className="container p-0">
      <div className="row p-0 m-0 align-items-center">
        <div className="col-auto">
          <img
            className="rounded-circle"
            src={userPicture}
            alt="No image"
            style={{
              width: "85px",
              height: "85px",
              objectFit: "cover",
            }}
          />
        </div>
        <div className="col">
          <p className="p-0 m-0">
            <i>
              <h4 className="m-0 p-0">{userName}</h4>
            </i>
          </p>
          <div
            className="d-flex gap-2"
            style={{
              cursor: isEditable ? "pointer" : "default",
            }}
          >
            {[...Array(totalStars)].map((_, index) => {
              const starValue = index + 1;
              return (
                <span
                  key={index}
                  onClick={() => handleRatingClick(starValue)}
                  onMouseEnter={() => isEditable && setHoveredRating(starValue)}
                  onMouseLeave={() => isEditable && setHoveredRating(0)}
                  style={{
                    fontSize: "24px",
                    color: starValue <= (hoveredRating || rating) ? "gold" : "lightgray",
                    cursor: isEditable ? "pointer" : "default",
                  }}
                >
                  ★
                </span>
              );
            })}
          </div>
          <textarea
            placeholder="Write your comments here..."
            value={comment}
            onChange={handleCommentChange}
            disabled={!isEditable}
            style={{
              display: "block",
              width: "100%",
              height: "50px",
              marginTop: "6px",
              resize: "none",
              padding: "10px",
              fontSize: "16px",
            }}
          />
          {/* Buttons Section */}
          <div className="row mt-2">
            {!isEditable ? (
              <>
                <div className="col-auto mb-2">
                  <button
                    className="btn btn-link w-100"
                    onClick={toggleEdit}
                    style={{ backgroundColor: "transparent", color: "#6A9373" }}
                  >
                    <h4>
                      <i className="bi bi-pencil"></i> Edit
                    </h4>
                  </button>
                </div>
                {showDeleteButton && (
                  <div className="col-auto">
                    <button
                      className="btn btn-link w-100"
                      onClick={deleteFeedback}
                      style={{ backgroundColor: "transparent", color: "#dc3545" }}
                    >
                      <h4>
                        <i className="bi bi-trash"></i> Delete
                      </h4>
                    </button>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="col-auto">
                  <button
                    className="btn btn-link w-100"
                    onClick={saveFeedback}
                    style={{ backgroundColor: "transparent", color: "#6A9373" }}
                  >
                    <h4>
                      <i className="bi bi-check-lg"></i> Save
                    </h4>
                  </button>
                </div>
                <div className="col-auto">
                  <button
                    className="btn btn-link w-100"
                    onClick={clearFeedback}
                    style={{ backgroundColor: "transparent", color: "#4F5C56" }}
                  >
                    <h4>
                      <i className="bi bi-eraser-fill"></i> Clear
                    </h4>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>

  );
};

export default RatingWithComment;