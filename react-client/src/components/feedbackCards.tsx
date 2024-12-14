import React, { useState } from "react";
import useScreenWidth from "./screenSize";
import YumYenta from "../assets/logos/YumYenta-forkandknife-light.svg"

interface FeedbackCard {
  feedback_id: number;
  user_name: string;
  user_picture: string | null;
  message: string;
  date: string;
  rating: number;
}

interface FeedbackProps {
  feedbackData: FeedbackCard[];
}

const Feedback: React.FC<FeedbackProps> = ({ feedbackData }) => {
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

  const screenWidth = useScreenWidth();
  const cardsPerSet =
    screenWidth < 769 ? 1 : screenWidth < 1000 ? 2 : screenWidth < 1400 ? 3 : 4;

  const [currentSetIndex, setCurrentSetIndex] = useState(0);

  const currentCards = feedbackData.slice(
    currentSetIndex * cardsPerSet,
    (currentSetIndex + 1) * cardsPerSet
  );


  const loadNextSet = () => {
    if ((currentSetIndex + 1) * cardsPerSet < feedbackData.length) {
      setCurrentSetIndex((prevIndex) => prevIndex + 1);
    }
  };


  const loadPreviousSet = () => {
    if (currentSetIndex > 0) {
      setCurrentSetIndex((prevIndex) => prevIndex - 1);
    }
  };

  return (
    <div>
      <div className="m-2" style={styles.cardContainer}>
        {currentSetIndex > 0 && (
          <button
            className="border-0 bg-transparent"
            onClick={loadPreviousSet}
            style={styles.button}
          >
            <i className="bi bi-arrow-left"></i>
          </button>
        )}

        {currentCards.map((card) => (
          <div key={card.feedback_id} style={styles.card}>
            <img
              src={card.user_picture && card.user_picture != 'data:image/jpeg;base64,None' ? card.user_picture : YumYenta}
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