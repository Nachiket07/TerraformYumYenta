import React, { useState } from "react";
import useScreenWidth from "./screenSize";

interface FeedbackCard {
  feedback_id: number;
  user_name: string;
  user_picture: string | null; // Allow null for default handling
  message: string;
  date: string;
  rating: number;
}

interface FeedbackProps {
  feedbackData: FeedbackCard[];
}

const Feedback: React.FC<FeedbackProps> = ({ feedbackData }) => {
  // Styles for the container and card elements
  const styles: { [key: string]: React.CSSProperties } = {
    cardContainer: {
      display: "flex",
      flexWrap: "wrap",
      gap: "16px",
      justifyContent: "center",
    },
    card: {
      border: "1px solid #ccc",
      borderRadius: "8px",
      padding: "10px",
      width: "260px",
      textAlign: "center",
      boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.1)",
    },
    button: {
      padding: "0px",
      fontSize: "16px",
    },
  };

  // Number of cards to show per set based on screen width
  const screenWidth = useScreenWidth();
  const cardsPerSet =
    screenWidth < 769 ? 1 : screenWidth < 1000 ? 2 : screenWidth < 1400 ? 3 : 4;

  const [currentSetIndex, setCurrentSetIndex] = useState(0);

  // Calculate the cards to display based on the current set index
  const currentCards = feedbackData.slice(
    currentSetIndex * cardsPerSet,
    (currentSetIndex + 1) * cardsPerSet
  );

  // Function to load the next set of cards
  const loadNextSet = () => {
    if ((currentSetIndex + 1) * cardsPerSet < feedbackData.length) {
      setCurrentSetIndex((prevIndex) => prevIndex + 1);
    }
  };

  // Function to load the previous set of cards
  const loadPreviousSet = () => {
    if (currentSetIndex > 0) {
      setCurrentSetIndex((prevIndex) => prevIndex - 1);
    }
  };

  return (
    <div>
      <div className="m-2" style={styles.cardContainer}>
        {/* Previous Button */}
        {currentSetIndex > 0 && (
          <button
            className="border-0 bg-transparent"
            onClick={loadPreviousSet}
            style={styles.button}
          >
            <i className="bi bi-arrow-left"></i>
          </button>
        )}

        {/* Feedback Cards */}
        {currentCards.map((card) => (
          <div key={card.feedback_id} style={styles.card}>
            <img
              src={card.user_picture || "../default-image-path.jpg"} // Handle null
              alt="User"
              style={{
                width: "100px",
                height: "100px",
                borderRadius: "50%",
                objectFit: "cover",
                marginBottom: "10px",
              }}
            />
            <h3>{card.user_name}</h3>
            <p>★{card.rating}/5</p>
            <p>{card.message}</p>
            <div className="card-footer">
              <small className="text-muted">{card.date}</small>
            </div>
          </div>
        ))}

        {/* Next Button */}
        {(currentSetIndex + 1) * cardsPerSet < feedbackData.length && (
          <button
            className="border-0 bg-transparent"
            onClick={loadNextSet}
            style={styles.button}
          >
            <i className="bi bi-arrow-right"></i>
          </button>
        )}
      </div>
    </div>
  );
};

export default Feedback;