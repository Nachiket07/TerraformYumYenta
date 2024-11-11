import React from "react";

const ProfileInfo = () => {
    const userData = {username: "Alice", profileBio: "I am just kidding, it's just a profile bio info", date: "2023-11-01", norecipes:5 };
    return (
        <>
        <div className= 'card p-2 m-2' style={{}}>
            <h3><center>Creator</center></h3>
            <img className='card-img-top' src='../src/assets/images/images.jpg' alt='No image' />
            <div className='card-body'>
                <h5 className='card-title'>{userData.username}</h5>
                <p className='card-text m-1 p-1' style={{height:'auto'}}>{userData.profileBio}</p>
            </div>
            <div className='card-footer'>
                <small className='text-muted'>{userData.date}</small>
            </div>
        </div>
        </>
    )
};

export default ProfileInfo;