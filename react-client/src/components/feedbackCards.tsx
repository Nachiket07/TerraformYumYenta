import { overflow } from 'html2canvas/dist/types/css/property-descriptors/overflow';
import { overflowWrap } from 'html2canvas/dist/types/css/property-descriptors/overflow-wrap';
import React from 'react';
import { useState } from 'react';
import useScreenWidth from './screenSize';

// Main Feedback Component
const Feedback = () => {
<<<<<<< HEAD
  // Sample feedback data
const feedbackData = [
    { id: 1, name: "Alice", message: "Great service! Great service! Great service! Great service! Great service! Great service! Great service! Great service! Great service! Great service! Great service! Great service! Great service! Great service! ", date: "2023-11-01", rating: 3 },
    { id: 2, name: "Bob", message: "Very satisfied with the product!", date: "2023-11-03", rating: 5 },
    { id: 3, name: "Charlie", message: "Could improve customer support.", date: "2023-11-05", rating: 4 },
    { id: 4, name: "Alice", message: "Great service!", date: "2023-11-01", rating: 3 },
    { id: 5, name: "Alice", message: "Great service!", date: "2023-11-01", rating: 3 },
    { id: 6, name: "Alice", message: "Great service! Great service! Great service! Great service! Great service! Great service! Great service! ", date: "2023-11-01", rating: 3 },
    { id: 7, name: "Alice", message: "Great service!", date: "2023-11-01", rating: 3 },
    { id: 8, name: "Alice", message: "Great service!", date: "2023-11-01", rating: 3 },
    { id: 9, name: "Alice", message: "Great service!", date: "2023-11-01", rating: 3 },
    { id: 10, name: "Alice", message: "Great service!", date: "2023-11-01", rating: 3 },
    { id: 11, name: "Alice", message: "Great service!", date: "2023-11-01", rating: 3 },
    ];

// Styles for the container and card elements
const styles = {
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
if (screenWidth < 769) {cardsPerSet = 1;}
else if (screenWidth < 1000) {cardsPerSet = 2;}
else if (screenWidth < 1400){cardsPerSet=3;}
else {cardsPerSet=4;}

const [currentSetIndex, setCurrentSetIndex] = useState(0);

// Calculate the cards to display based on the current set index
const currentCards = feedbackData.slice(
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


// return (
//     <div className='card-group' style={{overflowX:'auto'}}>
//         {feedbackData.map(item => (
//             <div className="">
//             <div className="col">
//                 <div className= 'card p-2 m-2' style={{width:'270px'}}>
//                     <div className='row'>
//                         <div className='col-6'>
//                             <img className='card-img-top' src='./images.jpg' alt='No image' 
//                                  style={{width: "100px", // Set width and height to the same value
//                                         height: "100px",
//                                         borderRadius: "50%",      // This makes it circular
//                                         objectFit: "cover",       // Ensures the image fills the circle
//                                         paddingTop :'0px',
//                                         marginTop :'0px'
//                                         }}/>
//                         </div>
//                         <div className='col-6 card-body'>
//                             <h5 className='card-title'>{item.name}</h5>
//                             <p>★{item.rating}/5</p>
//                         </div>
//                     </div>
//                     <div className='row text-wrap'>
//                         <p className='card-text mx-auto' style={{height:'auto'}}>{item.message}</p>
//                     </div>
//                     <div className='card-footer'>
//                         <small className='text-muted'>{item.date}</small>
//                     </div>
//                 </div>
//             </div>
//             </div>
//         ))}
//     </div> 
// );
return (
    <div>
        {/* <p>Current Screen Width: {screenWidth}px</p> */}
        <div className = 'mt-2' style={styles.cardContainer}>
        {currentSetIndex > 0 && (
            <button className='border-0 bg-transparent' onClick={loadPreviousSet} style={styles.button}>
                <i className="bi bi-arrow-left"></i>
            </button>
        )}
        {currentCards.map(card => (
            <div key={card.id} style={styles.card}>
                <img className='card-img-top' src='../src/assets/images/images.jpg' alt='No image' 
                                 style={{width: "100px", // Set width and height to the same value
                                        height: "100px",
                                        borderRadius: "50%",      // This makes it circular
                                        objectFit: "cover",       // Ensures the image fills the circle
                                        paddingTop :'0px',
                                        marginTop :'0px'
                                        }}/>
                <h3>{card.name}</h3><p>★{card.rating}/5</p>
                <p>{card.message}</p>
                <div className='card-footer'>
                    <small className='text-muted'>{card.date}</small>
                </div>
            </div>
        ))}
        {(currentSetIndex + 1) * cardsPerSet < feedbackData.length && (
        <button className='border-0 bg-transparent' onClick={loadNextSet} style={styles.button}>
            <i className="bi bi-arrow-right"></i>
        </button>
        )}
        </div>
    </div>
);
=======
    // Sample feedback data
    const feedbackData: { id: number; name: string; message: string; date: string; rating: number }[] = [
        { id: 1, name: "Alice", message: "Great service! Great service! Great service! Great service! Great service! Great service! Great service! Great service! Great service! Great service! Great service! Great service! Great service! Great service! ", date: "2023-11-01", rating: 3 },
        { id: 2, name: "Bob", message: "Very satisfied with the product!", date: "2023-11-03", rating: 5 },
        { id: 3, name: "Charlie", message: "Could improve customer support.", date: "2023-11-05", rating: 4 },
        { id: 4, name: "Alice", message: "Great service!", date: "2023-11-01", rating: 3 },
        { id: 5, name: "Alice", message: "Great service!", date: "2023-11-01", rating: 3 },
        { id: 6, name: "Alice", message: "Great service! Great service! Great service! Great service! Great service! Great service! Great service! ", date: "2023-11-01", rating: 3 },
        { id: 7, name: "Alice", message: "Great service!", date: "2023-11-01", rating: 3 },
        { id: 8, name: "Alice", message: "Great service!", date: "2023-11-01", rating: 3 },
        { id: 9, name: "Alice", message: "Great service!", date: "2023-11-01", rating: 3 },
        { id: 10, name: "Alice", message: "Great service!", date: "2023-11-01", rating: 3 },
        { id: 11, name: "Alice", message: "Great service!", date: "2023-11-01", rating: 3 },
    ];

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
    const currentCards: { id: number; name: string; message: string; date: string; rating: number }[] = feedbackData.slice(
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


    // return (
    //     <div className='card-group' style={{overflowX:'auto'}}>
    //         {feedbackData.map(item => (
    //             <div className="">
    //             <div className="col">
    //                 <div className= 'card p-2 m-2' style={{width:'270px'}}>
    //                     <div className='row'>
    //                         <div className='col-6'>
    //                             <img className='card-img-top' src='./images.jpg' alt='No image' 
    //                                  style={{width: "100px", // Set width and height to the same value
    //                                         height: "100px",
    //                                         borderRadius: "50%",      // This makes it circular
    //                                         objectFit: "cover",       // Ensures the image fills the circle
    //                                         paddingTop :'0px',
    //                                         marginTop :'0px'
    //                                         }}/>
    //                         </div>
    //                         <div className='col-6 card-body'>
    //                             <h5 className='card-title'>{item.name}</h5>
    //                             <p>★{item.rating}/5</p>
    //                         </div>
    //                     </div>
    //                     <div className='row text-wrap'>
    //                         <p className='card-text mx-auto' style={{height:'auto'}}>{item.message}</p>
    //                     </div>
    //                     <div className='card-footer'>
    //                         <small className='text-muted'>{item.date}</small>
    //                     </div>
    //                 </div>
    //             </div>
    //             </div>
    //         ))}
    //     </div> 
    // );
    return (
        <div>
            {/* <p>Current Screen Width: {screenWidth}px</p> */}
            <div className='mt-2' style={styles.cardContainer}>
                {currentSetIndex > 0 && (
                    <button className='border-0 bg-transparent' onClick={loadPreviousSet} style={styles.button}>
                        <i className="bi bi-arrow-left"></i>
                    </button>
                )}
                {currentCards.map((card: { id: number; name: string; message: string; date: string; rating: number }) => (
                    <div key={card.id} style={styles.card}>
                        <img className='card-img-top' src='../src/assets/images/images.jpg' alt='No image'
                            style={{
                                width: "100px", // Set width and height to the same value
                                height: "100px",
                                borderRadius: "50%",      // This makes it circular
                                objectFit: "cover",       // Ensures the image fills the circle
                                paddingTop: '0px',
                                marginTop: '0px'
                            }} />
                        <h3>{card.name}</h3><p>★{card.rating}/5</p>
                        <p>{card.message}</p>
                        <div className='card-footer'>
                            <small className='text-muted'>{card.date}</small>
                        </div>
                    </div>
                ))}
                {(currentSetIndex + 1) * cardsPerSet < feedbackData.length && (
                    <button className='border-0 bg-transparent' onClick={loadNextSet} style={styles.button}>
                        <i className="bi bi-arrow-right"></i>
                    </button>
                )}
            </div>
        </div>
    );
>>>>>>> remotes/origin/release/Iteration-2
};

export default Feedback;
