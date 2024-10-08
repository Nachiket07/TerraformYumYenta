import React from 'react';
import { Card, Image } from 'react-bootstrap';

interface AboutTeamProps {
    imageSrc: string;
    name: string;
    description: string;
}

const AboutTeam: React.FC<AboutTeamProps> = ({ imageSrc, name, description }) => {
    return (
        <Card className="shadow rounded-3 align-items-center p-1 mx-2 my-2">
            <Card.Body>
                <Image
                    src={imageSrc}
                    rounded
                    className='card-img-top'
                    alt={name}
                />
                <Card.Title className='my-1 fs-3'>{name}</Card.Title>
                <Card.Text>{description}</Card.Text>
            </Card.Body>
        </Card>
    );
};

export default AboutTeam;