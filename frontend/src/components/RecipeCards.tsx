import { overflow } from 'html2canvas/dist/types/css/property-descriptors/overflow';
import { overflowWrap } from 'html2canvas/dist/types/css/property-descriptors/overflow-wrap';
import React from 'react';
import { useState } from 'react';
import useScreenWidth from './screenSize';
import { useNavigate } from 'react-router-dom';
import YumYentaLogo from '../assets/logos/YumYenta-forkandknife-light.svg';
interface recipe {
    approval_status: string,
    creation_date: string,
    image: string,
    recipe_id: number,
    title: string,
}
const RecipeCards = (recipesData: any) => {
    // Sample data
    // const feedbackData: { recipe_id: number; title: string; image: string; creation_date: string; approval_status: string }[] = [
    //     { recipe_id: 1, title: "Alice", image: '../src/assets/images/images.jpg',creation_date: "2023-11-01", approval_status: "approved" },
    //     { recipe_id: 2, title: "Bob", image: '../src/assets/images/images.jpg',creation_date: "2023-11-03", approval_status: "approved" },
    //     { recipe_id: 3, title: "Charlie",image: '../src/assets/images/images.jpg', creation_date: "2023-11-05", approval_status: "approved" },
    //     { recipe_id: 4, title: "Alice",image: '../src/assets/images/images.jpg', creation_date: "2023-11-01", approval_status: "approved" },
    //     { recipe_id: 5, title: "Alice",image: '../src/assets/images/images.jpg', creation_date: "2023-11-01", approval_status: "approved" },
    //     { recipe_id: 6, title: "Alice",image: '../src/assets/images/images.jpg', creation_date: "2023-11-01", approval_status: "approved" },
    //     { recipe_id: 7, title: "Alice",image: '../src/assets/images/images.jpg', creation_date: "2023-11-01", approval_status: "approved" },
    //     { recipe_id: 8, title: "Alice",image: '../src/assets/images/images.jpg', creation_date: "2023-11-01", approval_status: "approved" },
    //     { recipe_id: 9, title: "Alice",image: '../src/assets/images/images.jpg', creation_date: "2023-11-01", approval_status: "approved" },
    //     { recipe_id: 10, title: "Alice",image: '../src/assets/images/images.jpg', creation_date: "2023-11-01", approval_status: "approved" },
    //     { recipe_id: 11, title: "Alice",image: '../src/assets/images/images.jpg', creation_date: "2023-11-01", approval_status: "approved" },
    // ];
    const feedbackData: recipe[] = recipesData.recipesData;
    const navigate = useNavigate();
    // console.log(recipesData.recipesData)
    // console.log(feedbackData)

    // Styles for the container and card elements
    const styles: { [key: string]: React.CSSProperties } = {
        cardContainer: {
            display: 'flex',
            flexWrap: 'wrap',
            gap: '16px',
            justifyContent: 'center',
        },
        card: {
            border: '1px solid #ccc',
            borderRadius: '8px',
            padding: '10px',
            width: '260px',
            textAlign: 'center',
            boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.1)',
        },
        button: {
            padding: '0px',
            fontSize: '16px',
        },
    };

    // Number of cards to show per set
    var cardsPerSet = 4;
    const screenWidth = useScreenWidth();
    if (screenWidth < 769) { cardsPerSet = 1; }
    else if (screenWidth < 1000) { cardsPerSet = 2; }
    else if (screenWidth < 1400) { cardsPerSet = 3; }
    else { cardsPerSet = 4; }

    const [currentSetIndex, setCurrentSetIndex] = useState(0);

    // Calculate the cards to display based on the current set index
    const currentCards: { recipe_id: number; title: string; image: string; creation_date: string; approval_status: string }[] = feedbackData.slice(
        currentSetIndex * cardsPerSet,
        (currentSetIndex + 1) * cardsPerSet
    );

    // Function to load the next set of cards
    const loadNextSet = () => {
        if ((currentSetIndex + 1) * cardsPerSet < feedbackData.length) {
            setCurrentSetIndex(prevIndex => prevIndex + 1);
        }
    };

    // Function to load the previous set of cards
    const loadPreviousSet = () => {
        if (currentSetIndex > 0) {
            setCurrentSetIndex(prevIndex => prevIndex - 1);
        }
    };

    return (
        <div>
            {/* <p>Current Screen Width: {screenWidth}px</p> */}
            <div className='mt-2' style={styles.cardContainer}>
                {currentSetIndex > 0 && (
                    <button className='border-0 bg-transparent' onClick={loadPreviousSet} style={styles.button}>
                        <i className="bi bi-arrow-left"></i>
                    </button>
                )}
                {currentCards.map((card: { recipe_id: number; title: string; image: string; creation_date: string; approval_status: string }) => (
                    <div
                        key={card.recipe_id}
                        style={styles.card}
                        onClick={() => navigate(`/rd?recipe_id=${card.recipe_id}`)}
                    >
                        <img className='card-img-top' src={card.image || YumYentaLogo} alt='No image'
                            style={{
                                width: "100px", // Set width and height to the same value
                                height: "100px",
                                borderRadius: "50%",      // This makes it circular
                                objectFit: "cover",       // Ensures the image fills the circle
                                paddingTop: '0px',  //use navigate for accurate redirection on line 111
                                marginTop: '0px'
                            }} />
                        <a onClick={() => navigate('/rd?recipe_id=' + card.recipe_id)}><h3>{card.title}</h3></a> 
                        <div className='card-footer'>
                            <p>{card.approval_status}</p>
                            <small className='text-muted'>Created: {card.creation_date}</small>
                        </div>
                    </div>
                ))}
                {(currentSetIndex + 1) * cardsPerSet < feedbackData.length && (
                    <button className='border-0 bg-transparent' onClick={loadNextSet} style={styles.button}>
                        <i className="bi bi-arrow-right"></i>
                    </button>
                )}
            </div>
        </div >
    );
};

export default RecipeCards;