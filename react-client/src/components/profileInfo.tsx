import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import YumYentaLogo from '../assets/logos/YumYenta-forkandknife-light.svg';

interface ProfileInfoProps {
    creatorId: number;
}

interface CreatorDetails {
    picture_url: string;
    username: string;
    description: string;
    creation_date: string;
}

const ProfileInfo: React.FC<ProfileInfoProps> = ({ creatorId }) => {
    const [creatorDetails, setCreatorDetails] = useState<CreatorDetails | null>(null);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate(); // Hook for navigation

    useEffect(() => {
        const fetchCreatorDetails = async () => {
            try {
                const response = await fetch(
                    `${import.meta.env.VITE_BACKEND_URL}/api/getcreatordetails?creator_id=${creatorId}`
                );

                if (!response.ok) {
                    throw new Error("Failed to fetch creator details.");
                }

                const data = await response.json();
                if (data.error) {
                    throw new Error(data.error);
                }

                setCreatorDetails(data[0]); // Assuming the API returns an array with one object
            } catch (err: any) {
                setError(err.message || "An unexpected error occurred.");
            }
        };

        fetchCreatorDetails();
    }, [creatorId]);

    const handleCardClick = () => {
        if (creatorId != -1) {
            navigate(`/userprofile/${creatorId}`);
        }
    };

    if (error) {
        return <div className="text-danger">Error: {error}</div>;
    }

    if (!creatorDetails) {
        return <div>Loading details...</div>;
    }

    return (
        <div
            className="card p-3 shadow-sm"
            onClick={handleCardClick} // Add click handxnavigation
            style={{ cursor: "pointer" }} // Ensure the cursor changes to indicate a clickable area
        >
            <div className="text-center">
                <img
                    className="card-img-top rounded-circle mx-auto mb-3"
                    src={creatorDetails.picture_url || YumYentaLogo}
                    alt={`${creatorDetails.username}'s profile`}
                    style={{ width: "100px", height: "100px", objectFit: "cover" }}
                />
                <h5 className="card-title fw-bold">{creatorDetails.username}</h5>
                <p className="card-text">{creatorDetails.description || "No bio provided."}</p>
                <small className="text-muted">Joined: {creatorDetails.creation_date}</small>
            </div>
        </div>
    );
};

export default ProfileInfo;
