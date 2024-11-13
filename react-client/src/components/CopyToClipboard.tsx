import React, { useState } from 'react';

const CopyToClipboardButton = ({test2Copy,msg,type}) => {

    const [copySuccess, setCopySuccess] = useState(false);
    const [copiedText, setCopiedText] = useState('');    
    const handleCopyClick = async (titleText) => {
        try {
            await navigator.clipboard.writeText(titleText);
            setCopiedText(titleText); // Store the copied text for display
                setCopySuccess(true);
                setTimeout(() => {
                    setCopySuccess(false); // Clear message after 2 seconds
                }, 2000); 
            } catch (err) {
                console.error('Failed to copy: ', err);
            }
        };
    const popupStyle = {
        position: 'absolute',
        // bottom: '-40px', // Position below the button
        // left: '30%',
        // transform: 'translateX(-50%)',
        backgroundColor: '#4F5C56',
        color: '#fff',
        padding: '10px 15px',
        borderRadius: '5px',
        // zIndex: 1000,
        opacity: 0.9,
        transition: 'opacity 0.3s ease-in-out',
    };

return (
    // <div className='col-3 m-0'>
    <>
        <button className="col-3 border-0 bg-transparent mx-auto" onClick={() => handleCopyClick(test2Copy,msg,type)}>
        {(type == 'TITLE') && <i className="bi bi-copy d-none d-lg-flex" style={{ fontSize: '1.5rem' }}></i>}
        {(type == 'URL') && <><i className="bi bi-share-fill d-none d-lg-flex" style={{ fontSize: '1.5rem' }}></i><span className='d-lg-none text-nowrap'>Copy URL</span></>}
        </button>
        {copySuccess && (<div style={popupStyle}>{msg}</div>)}
    </>
    );
};

export default CopyToClipboardButton;
