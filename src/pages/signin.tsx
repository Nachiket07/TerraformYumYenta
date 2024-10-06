// import Message from './Message'
import Login from "../components/Login";
import Signup from "../components/Signup";
import { useState } from "react";

export function Signin() {
    const [login, goToLogin] = useState(true);
    const [signup, goToSingup] = useState(false);
    return (
        <>
            {login && (
                <Login
                    gotosingup={() => {
                        goToSingup(true);
                        goToLogin(false);
                    }}
                ></Login>
            )}
            {signup && (
                <Signup
                    gotologin={() => {
                        goToLogin(true);
                        goToSingup(false);
                    }}
                ></Signup>
            )}
        </>
    );
}