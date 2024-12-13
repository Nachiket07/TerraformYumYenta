
import AboutTeam from '../components/AboutTeam';
import { Row, Col } from 'react-bootstrap';
import Matthew from '../assets/images/forsyth.jpeg';
import Nachiket from '../assets/images/nachiket.jpg';
import Namrata from '../assets/images/namrata.jpg';
import Saurabh from '../assets/images/saurabh.jpg';
import Vardhan from '../assets/images/vardhan.jpeg';

export function Home() {

    return (
        <div>
            <div className="rounded-3 shadow mx-4 mb-4">
                <h1 className="text-center text-dark fw-bold my-4 pt-4">Welcome to YumYenta!</h1>
                <h5 className="text-center rounded-bottom-3 pb-3 pt-3 px-2 shadow bg-dark text-light">
                    Use YumYenta to search for new recipes based on inputs such as ingredients or dietary preferences!
                </h5>
            </div>
            <div className="rounded-3 shadow mx-4 mb-4">
                <h2 className="mt-2 pt-2 text-center text-dark" >Instructions</h2>
                <div className="text-center py-3">
                    <div className="px-5 pb-2">
                        <h4>Create an account</h4>
                        <p className="px-5">To use YumYenta, you must first navigate to the Sign Up page and create an account</p>
                    </div>
                    <div className="px-5 pb-2">
                        <h4>Fill Out your Profile and Preferences</h4>
                        <p className="px-5">Once you create an account, navigate to the Edit Profile page to fill out your profile information and dietary preferences. These preferences will be used to filter out recipes that don't match your needs</p>
                    </div>
                    <div className="px-5 pb-2">
                        <h4>Search for Recipes</h4>
                        <p className="px-5">Next, you can start searching for recipes using the Recipe Suggestion page. You can either search based on ingredients you have available or search for a recipe directly by name</p>

                    </div>
                    <div className="px-5 pb-2">
                        <h4>Leave Ratings and Feedback for Recipes</h4>
                        <p className="px-5">Find a recipe you like or want to provide constructive feedback? Use the Give Feedback option at the bottom of a recipes page to add a rating and/or comment to the recipe</p>
                    </div>
                    <div className="px-5 pb-2">
                        <h4>Create your Own Recipes</h4>
                        <p className="px-5">If you have a recipe you'd like to share, head over to the Create Recipe page to submit it for review. One of our admins will review your submission and determine if it would be a good fit for YumYenta. You can view the status of your recipe submission from your profile</p>
                    </div>
                </div>
            </div>
            <div className="rounded-3 shadow mx-4 mb-4">
                <h2 className="mt-3 mb-2 pt-3 text-center text-dark" >Meet the Team</h2>
                <Row className="justify-content-center my-2 mx-2 pb-2">
                    <Col md={4} className="justify-content-center">
                        <AboutTeam
                            imageSrc={Matthew}
                            name="Matthew Forsyth"
                            description="Hello, I'm Matt. I’m pursuing a master’s in software engineering. I’m originally from Shelby Twp., MI and my undergraduate degree is from Michigan State University, where I majored in mechanical engineering and minored in computer science. I am currently a mechatronic software engineer at General Motors, working on the HWIO layer of automotive ECU's. In my free time I like to read, spend time with my dog, do wildlife photography, and hike."
                        ></AboutTeam>
                    </Col>
                    <Col md={4} className="justify-content-center">
                        <AboutTeam
                            imageSrc={Nachiket}
                            name="Nachiket Kelkar"
                            description="Hello, my name is Nachiket. I am pursuing a Master’s in Artificial Intelligence. I am originally from India. I have a bachelor's degree in Computer Engineering. I have worked as a web developer for 4 years for Tata Consultancy Services (TCS).  I have worked on several web development projects and I am familiar with javascript, jQuery, HTML, CSS, C#, and ASP.NET. I am also familiar with JAVA as I have worked on projects in Android app development. I am a foodie & I love watching chess matches while having my food."
                        ></AboutTeam>
                    </Col>
                    <Col md={4} className="justify-content-center">
                        <AboutTeam
                            imageSrc={Namrata}
                            name="Namrata Raut"
                            description="Hi, I'm Namrata, a Technical Support Team Lead with expertise in project and team management. Currently pursuing an MS in Project Management at University of Michigan, set to graduate in 2025. I'm known for my customer-centric approach, making me a top choice for companies prioritizing client satisfaction. Outside of work, I'm a devoted cat owner, finding joy and energy in my feline companion."
                        ></AboutTeam>
                    </Col>
                    <Col md={4} className="justify-content-center">
                        <AboutTeam
                            imageSrc={Saurabh}
                            name="Saurabh Raokhande"
                            description="My name is Saurabh Raokhande, and I am currently pursuing a Master’s in Artificial Intelligence. I have worked as a Data Analyst at Thales, where I contributed to biometric system reporting and dashboard creation for airport services. Additionally, I have experience as a data analyst at various organizations, applying machine learning techniques and creating data-driven insights. I enjoy reading and exploring new technologies, staying up-to-date with advancements in AI, data science, and programming tools"
                        ></AboutTeam>
                    </Col>
                    <Col md={4} className="justify-content-center">
                        <AboutTeam
                            imageSrc={Vardhan}
                            name="Venkata Sai Vardhan"
                            description="Hi, I’m Venkata Sai Vardhan, and I’m currently pursuing a master’s in Artificial Intelligence. Originally from India, I now live in Dearborn, Michigan. I earned my bachelor’s degree in computer science and have been working as a database developer/ Oracle ERP developer at TCS since then. In my spare time, I enjoy playing chess, hanging out with friends and exploring origami."
                        ></AboutTeam>
                    </Col>
                </Row>
            </div>


        </div>
    );
}