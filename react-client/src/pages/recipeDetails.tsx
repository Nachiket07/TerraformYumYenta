import React, { useRef } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import "bootstrap-icons/font/bootstrap-icons.css";
import Container from "react-bootstrap/Container";
import { useState } from "react";
import RatingWithComment from "../components/Rating";
import CopyToClipboardButton from "../components/CopyToClipboard";
import DownloadPDF from "../components/downloadPDF";
import Feedback from "../components/feedbackCards";
import ProfileInfo from "../components/profileInfo";
import Favorite from "../components/favButton";
import { Navbar, Nav, Button } from 'react-bootstrap';

import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { lineBreak } from "html2canvas/dist/types/css/property-descriptors/line-break";

export default function RecipeDetails() {

    // fixed image size
    const imgstyle = {
        width: '100%',   // Fixed width
        height: 'auto',  // Fixed height
        objectFit: 'cover'
    };

    // to vertically aline elements to last -- not working
    const paragraphStyle = {
        position: 'absolute'
        // bottom: 0, // Align to the bottom
        // left: 0, // Align to the left
        // right: 0, // Align to the right
        // margin: 0, // Reset margin
    };

    // to pdf
    const pdfRef = useRef<HTMLDivElement>(null);

    // give feedback
    const [giveFeedback, setGiveFeedback] = useState(false);
    const handleFeedbackSubmit = (feedback: any) => {
        console.log("Submitted Feedback:", feedback);
    };
    const buttonStyle = {
        backgroundColor: 'transparent',
        color: '#4F5c56',
        // borderRadius : '4px',
        margin: '5px'
    }

    // responsive buttons
    const handleButtonClick = (button) => {
        console.log(`Button ${button} clicked`);
    };



    const [recipeDetails, setRecipeDetails] = useState('');
    const [called, giveCall] = useState(false);
    const [ingredientlist, setIngredientList] = useState([])
    var [instructionsList, setInstructionsList] = useState([])
    // var setInstructionsList = []
    //   const [error, setError] = useState(null);

    // Step 1: Extract the `title` from the URL query parameter
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const title = searchParams.get("title");


    const sendIngredients = async () => {
        try {
            const response = await fetch(`http://localhost:5000/api/details?title=${title}`,);
            // console.log(response)
            // alert(response)
            if (!response.ok) {
                throw new Error('Failed to get the Recipe');
            }

            const data = await response.json();
            setRecipeDetails(data)
            setIngredientList(data['ingredients'])
            setInstructionsList(data['instructions'].split("\n"))
            console.log('Response from API:', setInstructionsList);
        } catch (error) {
            console.error('Error:', error);
        }
    };
    if (!called) {
        sendIngredients()
        giveCall(true)
    }
    else {
        console.log('not called')
    }

    //   // Step 3: Handle loading, errors, and display the fetched data
    //   if (error) {
    //     return <p>Error: {error}</p>;
    //   }

    //   if (!recipeDetails) {
    //     return <p>Loading...</p>;
    //   }




    return (
        <>
            <div className="container">
                <div ref={pdfRef}>
                    <div className="row border m-1 p-1">
                        {/* <h3 className="col-10 p-2 text-break">The Recipe title</h3> 66 characters limit */}
                        <div>
                            <Navbar expand="lg" className="bg-light m-0 p-0">
                                <Container>
                                    <Navbar.Brand className="col-lg-10 text-break">{recipeDetails['title']}</Navbar.Brand>
                                    {/* Toggle button for collapse (hamburger icon) */}
                                    <Navbar.Toggle aria-controls="navbarResponsive" />

                                    {/* Collapsible content */}
                                    <Navbar.Collapse className="col-1" id="navbarResponsive">
                                        <Nav className="">
                                            {/* Copy title */}
                                            <CopyToClipboardButton test2Copy={'the recipe'} msg={'Copied!'} type={'TITLE'} />
                                            {/* Download button */}
                                            <DownloadPDF pdfRef={pdfRef} />
                                            {/* Favorite button */}
                                            <Favorite />
                                            {/* share button */}
                                            <CopyToClipboardButton test2Copy={window.location.href} msg={'URL copied to clipboard'} type={'URL'} />
                                        </Nav>
                                    </Navbar.Collapse>
                                </Container>
                            </Navbar>
                        </div>
                    </div>
                    <div className="row border m-1 p-1 justify-content-evenly">
                        <div className="col-8 border justify-content-center">
                            <img src="../src/assets/images/images.jpg" alt="no image" className="rounded" style={imgstyle} />
                        </div>
                        <div className="col-3 border-0 p-2 m-2">
                            {/* <h6><b>Dietary Info: </b>{recipeDetails['dietary_preferences']}</h6> */}
                            <h6><b>Estimated Time: </b>{recipeDetails['estimated_time']}</h6>
                            <h6><b>Rating: </b>5/5</h6>
                            <h6><b>Created By: </b>{recipeDetails['created_by']}</h6>
                            <h6><b>Created Date: </b>{recipeDetails['creation_date']}</h6>
                        </div>
                    </div>
                    <div className="row border m-1 p-1 justify-content-start">
                        <div className="col-lg-9 col-12 mx-auto">
                            {/* <div className="border m-1 p-1">description</div> */}
                            <div className="border m-1 p-1"><h4>Ingredients:</h4>
                                <ul>
                                    {ingredientlist.map(item => (
                                        <li>{item.name} {item.quantity} {item.unit}</li>
                                    ))}
                                    {/* {ingredientlist} */}
                                </ul>
                            </div>
                        </div>
                        <div className="col-3 border-0 mx-auto d-none d-lg-inline">
                            <ProfileInfo />
                        </div>
                    </div>
                    <div className="row border m-1 p-1 justify-content-evenly">
                        <div><h4>Instructions:</h4><ol>{instructionsList.map(instruction => (<li>{instruction}</li>))}</ol></div>
                    </div>
                </div>
                <div className="row border m-1 p-1 justify-content-evenly">
                    <div className="border-0 mx-auto">
                        <h4>Feedback</h4>
                        {!giveFeedback && <button className="border-0 mx-auto" style={buttonStyle} onClick={() => setGiveFeedback(true)}>
                            <h5><i className="bi bi-chat-right-text"></i> Give feedback</h5>
                        </button>}
                        {giveFeedback && <RatingWithComment totalStars={5} initialRating={0} onFeedbackSubmit={handleFeedbackSubmit} />}
                        {giveFeedback && <button className='border-0' style={buttonStyle} onClick={() => setGiveFeedback(false)}>
                            <h5><i className="bi bi-trash3"></i>Delete</h5>
                        </button>}
                    </div>
                    <div className="border-0 mx-auto">
                        <Feedback />
                    </div>
                </div>
            </div>
        </>
    );
}
