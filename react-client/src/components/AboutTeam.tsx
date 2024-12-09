import React from 'react';
import { Card, Image } from 'react-bootstrap';

interface AboutTeamProps {
    imageSrc: string;
    name: string;
    description: string;
}

const AboutTeam: React.FC<AboutTeamProps> = ({ imageSrc, name, description }) => {
    return (
        <Card className="shadow rounded-5 align-items-center p-1 mx-1 my-2 bg-dark">
            <Card.Body className="align-items-center text-light">
                <div className='text-center'>
                    <Image
                        src={imageSrc}
                        className="rounded-3 card-img-top shadow"
                        alt={name}
                        style={{ width: 'auto', height: '200px' }}
                    />
                </div>
                <Card.Title className='my-1 fs-3 text-center'>{name}</Card.Title>
                <Card.Text className='text-center'>{description}</Card.Text>
            </Card.Body>
        </Card>
    );
};

export default AboutTeam;