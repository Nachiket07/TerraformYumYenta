import React, { useState } from "react";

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
  userPicture = "../src/assets/images/no-image.jpg",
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
      <div className="row p-0 m-0 border-0">
        <div className="col-1 border-0 d-none d-lg-inline">
          <img
            className="image-fluid rounded-circle"
            src={userPicture}
            alt="No image"
            style={{
              width: "85px",
              height: "85px",
              objectFit: "cover",
              paddingTop: "3px",
              paddingLeft: "0px",
              marginTop: "6px",
              marginLeft: "0px",
            }}
          />
        </div>
        <div className="col-lg-10 col-11" style={{ marginLeft: "0px" }}>
          <p className="p-0 m-0">
            <i>
              <h4 className="m-0 p-0">{userName}</h4>
            </i>
          </p>
          <div
            className="m-0 p-0"
            style={{
              display: "flex",
              gap: "5px",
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
        </div>
        <div className="col-1 border-0 m-0 p-0">
          {!isEditable ? (
            <>
              <button
                className="mx-auto border-0 mt-3"
                onClick={toggleEdit}
                style={{ backgroundColor: "transparent", color: "#6A9373" }}
              >
                <h4>
                  <i className="bi bi-pencil d-none d-lg-inline"></i> edit
                </h4>
              </button>
              {showDeleteButton && (
                <button
                  className="mx-auto border-0 mt-2"
                  onClick={deleteFeedback}
                  style={{ backgroundColor: "transparent", color: "#dc3545" }}
                >
                  <h4>
                    <i className="bi bi-trash d-none d-lg-inline"></i> delete
                  </h4>
                </button>
              )}
            </>
          ) : (
            <>
              <button
                className="mx-auto border-0 mt-3"
                onClick={saveFeedback}
                style={{ backgroundColor: "transparent", color: "#6A9373" }}
              >
                <h4>
                  <i className="bi bi-check-lg d-none d-lg-inline"></i> save
                </h4>
              </button>
              <button
                className="mx-auto border-0"
                onClick={clearFeedback}
                style={{
                  marginTop: "10px",
                  marginLeft: "5px",
                  backgroundColor: "transparent",
                  color: "#4F5C56",
                }}
              >
                <h4>
                  <i className="bi bi-eraser-fill d-none d-lg-inline"></i> clear
                </h4>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RatingWithComment;