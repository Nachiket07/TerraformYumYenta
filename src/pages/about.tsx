import React from 'react';
import AboutTeam from '../components/AboutTeam';
import { Container, Row, Col } from 'react-bootstrap';

export function About() {

    return (
        <>
            <Row className="justify-content-center my-2 mx-3">
                <Col md={4} className="justify-content-center">
                    <AboutTeam
                        imageSrc="../src/assets/images/forsyth.jpeg"
                        name="Matthew Forsyth"
                        description="Hello, I'm Matt. I’m pursuing a master’s in software engineering. I’m originally from Shelby Twp., MI and my undergraduate degree is from Michigan State University, where I majored in mechanical engineering and minored in computer science. I am currently a mechatronic software engineer at General Motors, working on the HWIO layer of automotive ECU's. In my free time I like to read, spend time with my dog, do wildlife photography, and hike."
                    ></AboutTeam>
                </Col>
                <Col md={4} className="justify-content-center">
                    <AboutTeam
                        imageSrc="../src/assets/images/rockyforsyth.jpeg"
                        name="Rocky Forsyth"
                        description="Hello, my name is Rocky. I don't know what this project is about, but I do know it's preventing my dad from playing fetch with me 24/7. I think that's very rude... I'm going to take a nap now."
                    ></AboutTeam>
                </Col>
                <Col md={4} className="justify-content-center">
                    <AboutTeam
                        imageSrc="../src/assets/images/mouse.png"
                        name="Mouse"
                        description="Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese. Cheese."
                    ></AboutTeam>
                </Col>
                <Col md={4} className="justify-content-center">
                    <AboutTeam
                        imageSrc="../src/assets/images/forsyth.jpeg"
                        name="Matthew Forsyth"
                        description="Hello, my name is Matthew Forsyth and I’m pursuing a master’s in software engineering. I’m originally from Shelby Twp., MI and my undergraduate degree is from Michigan State University, where I majored in mechanical engineering and minored in computer science. I am currently a mechatronic software engineer at General Motors, working on the HWIO layer of an ECU. In my free time I like to read, spend time with my dog, do wildlife photography, and hike."
                    ></AboutTeam>
                </Col>
                <Col md={4} className="justify-content-center">
                    <AboutTeam
                        imageSrc="../src/assets/images/forsyth.jpeg"
                        name="Matthew Forsyth"
                        description="Hello, my name is Matthew Forsyth and I’m pursuing a master’s in software engineering. I’m originally from Shelby Twp., MI and my undergraduate degree is from Michigan State University, where I majored in mechanical engineering and minored in computer science. I am currently a mechatronic software engineer at General Motors, working on the HWIO layer of an ECU. In my free time I like to read, spend time with my dog, do wildlife photography, and hike."
                    ></AboutTeam>
                </Col>
            </Row>
        </>
    );
}