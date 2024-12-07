import React from "react";

const ProfileInfo = () => {
    const userData = {username: "Alice", profileBio: "I am just kidding, it's just a profile bio info" };
    return (
        <>
        <div className= 'p-2 shadow rounded' style={{}}>
            <h3><center>Creator</center></h3>
            <center>
            <img className='card-img-top' src='../src/assets/images/images.jpg' alt='No image' 
                style={{
                    width: "100px", // Set width and height to the same value
                    height: "100px",
                    borderRadius: "50%",      // This makes it circular
                    objectFit: "cover",       // Ensures the image fills the circle
                    paddingTop: '0px',
                    marginTop: '0px'
                }}/>
            <div className='card-body'>
            <a href={''}><h5 className='card-title'>{userData.username}</h5></a>
                <p className='card-text m-1 p-2' style={{height:'auto'}}>{userData.profileBio}</p>
            </div>
            </center>
        </div>
        </>
    )
};

export default ProfileInfo;