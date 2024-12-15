import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import YumYentaLogo from '../assets/logos/YumYenta-forkandknife-light.svg';

interface ProfileInfoProps {
    creatorId: number;
    creatorUsername: string;
    creatorPic: string;
    creatorDescription: string;
    creatorActiveSince: string;
}

interface CreatorDetails {
    picture_url: string;
    username: string;
    description: string;
    creation_date: string;
}

const ProfileInfo: React.FC<ProfileInfoProps> = ({ creatorId, creatorUsername, creatorPic, creatorDescription, creatorActiveSince }) => {

    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate(); // Hook for navigation


    const handleCardClick = () => {
        if (creatorId != -1) {
            navigate(`/userprofile/${creatorId}`);
        }
    };

    if (error) {
        return <div className="text-danger">Error: {error}</div>;
    }

    return (
        <div
            className="card p-3 shadow-sm w-100"
            onClick={handleCardClick} // Add click handxnavigation
            style={{ cursor: "pointer" }} // Ensure the cursor changes to indicate a clickable area
        >
            <div className="text-center">
                <img
                    className="card-img-top rounded-circle mx-auto mb-3"
                    src={(creatorPic && creatorPic != 'data:image/jpeg;base64,None') ? creatorPic : YumYentaLogo}
                    alt={`${creatorUsername}'s profile`}
                    style={{ width: "100px", height: "100px", objectFit: "cover" }}
                />
                <h5 className="card-title fw-bold">{creatorUsername}</h5>
                <p className="card-text">{creatorDescription != "" ? creatorDescription : "No bio provided."}</p>
                <small className="text-muted">Joined: {creatorActiveSince}</small>
            </div>
        </div>
    );
};

export default ProfileInfo;
