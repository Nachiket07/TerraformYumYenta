import React, { useState } from "react";

<<<<<<< HEAD
const RatingWithComment = ({ totalStars = 5, initialRating = 0, onFeedbackSubmit }) => {
const [rating, setRating] = useState(initialRating);
const [hoveredRating, setHoveredRating] = useState(0);
const [isEditable, setIsEditable] = useState(true);
const [comment, setComment] = useState("");

const handleRatingClick = (value) => {
    if (isEditable) {
        setRating(value);
    }
};

const handleCommentChange = (e) => {
    setComment(e.target.value);
};

const toggleEdit = () => {
    if (isEditable && onFeedbackSubmit) {
        onFeedbackSubmit({ rating, comment });
    }
    setIsEditable((prev) => !prev);
};

const clearFeedback = () => {
    if (isEditable) {
    setRating(0);
    setComment("");
    setHoveredRating(0);
}};

return (
    <div className="container p-0">
        <div className="row p-0 m-0 border-0">
            <div className="col-1 border-0 d-none d-lg-inline">
                <img className="image-fluid rounded-circle" src='../src/assets/images/images.jpg' alt='No image' 
                                style={{
                                        width: "85px",          // Set width and height to the same value
                                        height: "85px",
                                        // borderRadius: "50%",      // This makes it circular
                                        objectFit: "cover",       // Ensures the image fills the circle
                                        paddingTop :'3px',
                                        paddingLeft:'0px',
                                        marginTop :'6px',
                                        marginLeft:'0px',
                                        // flexWrap:'wrap'
                                        }}
                />
            </div>
            <div className="col-lg-10 col-11" style={{marginLeft:'0px'}}>
                <p className="p-0 m-0"><i><h4 className="m-0 p-0">username</h4></i></p>
                <div className= 'm-0 p-0' style={{ display: "flex", gap: "5px", cursor: isEditable ? "pointer" : "default" }}>
                    {[...Array(totalStars)].map((_, index) => {
                        const starValue = index + 1;
                        return (
                            <span key={index} onClick={() => handleRatingClick(starValue)}
                                onMouseEnter={() => isEditable && setHoveredRating(starValue)}
                                onMouseLeave={() => isEditable && setHoveredRating(0)}
                                style={{fontSize: "24px",
                                    color: starValue <= (hoveredRating || rating) ? "gold" : "lightgray",
                                    cursor: isEditable ? "pointer" : "default",
                                    }}>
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
                <button className='mx-auto border-0 mt-3' onClick={toggleEdit} style={{objectFit:'cover', backgroundColor:'transparent', color:'#6A9373' }}>
                    {isEditable ? <h4><i className="bi bi-check-lg d-none d-lg-inline"></i>save</h4> : <h4><i className="bi bi-pencil d-none d-lg-inline"></i>edit</h4>}
                </button>
                <button className='mx-auto border-0' onClick={clearFeedback} style={{ marginTop: "10px", marginLeft: "5px", backgroundColor:'transparent' ,color:'#4F5C56'}}>
                    <h4><i className="bi bi-eraser-fill d-none d-lg-inline"></i>clear</h4>
                </button>
            </div>
        </div>
    </div>
=======
interface RatingWithCommentProps {
    totalStars?: number;
    initialRating?: number;
    onFeedbackSubmit?: (feedback: { rating: number; comment: string }) => void;
}

const RatingWithComment: React.FC<RatingWithCommentProps> = ({ totalStars = 5, initialRating = 0, onFeedbackSubmit }) => {
    const [rating, setRating] = useState(initialRating);
    const [hoveredRating, setHoveredRating] = useState(0);
    const [isEditable, setIsEditable] = useState(true);
    const [comment, setComment] = useState("");

    const handleRatingClick = (value: number) => {
        if (isEditable) {
            setRating(value);
        }
    };

    const handleCommentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setComment(e.target.value);
    };

    const toggleEdit = () => {
        if (isEditable && onFeedbackSubmit) {
            onFeedbackSubmit({ rating, comment });
        }
        setIsEditable((prev) => !prev);
    };

    const clearFeedback = () => {
        if (isEditable) {
            setRating(0);
            setComment("");
            setHoveredRating(0);
        }
    };

    return (
        <div className="container p-0">
            <div className="row p-0 m-0 border-0">
                <div className="col-1 border-0 d-none d-lg-inline">
                    <img className="image-fluid rounded-circle" src='../src/assets/images/images.jpg' alt='No image'
                        style={{
                            width: "85px",
                            height: "85px",
                            objectFit: "cover",
                            paddingTop: '3px',
                            paddingLeft: '0px',
                            marginTop: '6px',
                            marginLeft: '0px',
                        }}
                    />
                </div>
                <div className="col-lg-10 col-11" style={{ marginLeft: '0px' }}>
                    <p className="p-0 m-0"><i><h4 className="m-0 p-0">username</h4></i></p>
                    <div className="m-0 p-0" style={{ display: "flex", gap: "5px", cursor: isEditable ? "pointer" : "default" }}>
                        {[...Array(totalStars)].map((_, index) => {
                            const starValue = index + 1;
                            return (
                                <span key={index} onClick={() => handleRatingClick(starValue)}
                                    onMouseEnter={() => isEditable && setHoveredRating(starValue)}
                                    onMouseLeave={() => isEditable && setHoveredRating(0)}
                                    style={{
                                        fontSize: "24px",
                                        color: starValue <= (hoveredRating || rating) ? "gold" : "lightgray",
                                        cursor: isEditable ? "pointer" : "default",
                                    }}>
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
                    <button className='mx-auto border-0 mt-3' onClick={toggleEdit} style={{ objectFit: 'cover', backgroundColor: 'transparent', color: '#6A9373' }}>
                        {isEditable ? <h4><i className="bi bi-check-lg d-none d-lg-inline"></i>save</h4> : <h4><i className="bi bi-pencil d-none d-lg-inline"></i>edit</h4>}
                    </button>
                    <button className='mx-auto border-0' onClick={clearFeedback} style={{ marginTop: "10px", marginLeft: "5px", backgroundColor: 'transparent', color: '#4F5C56' }}>
                        <h4><i className="bi bi-eraser-fill d-none d-lg-inline"></i>clear</h4>
                    </button>
                </div>
            </div>
        </div>
>>>>>>> remotes/origin/release/Iteration-2
    );
};

export default RatingWithComment;
