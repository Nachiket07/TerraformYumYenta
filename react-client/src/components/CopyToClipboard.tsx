import React, { useState } from 'react';

interface CopyToClipboardButtonProps {
    test2Copy: string;
    msg: string;
    type: 'TITLE' | 'URL';
}

const CopyToClipboardButton: React.FC<CopyToClipboardButtonProps> = ({ test2Copy, msg, type }) => {
    const [copySuccess, setCopySuccess] = useState(false);
    const [copiedText, setCopiedText] = useState('');

    const handleCopyClick = async (titleText: string) => {
        try {
            await navigator.clipboard.writeText(titleText);
            setCopiedText(titleText);
            setCopySuccess(true);
            setTimeout(() => {
                setCopySuccess(false);
            }, 2000);
        } catch (err) {
            console.error('Failed to copy: ', err);
        }
    };

    const popupStyle: React.CSSProperties = {
        position: 'absolute',
        backgroundColor: '#4F5C56',
        color: '#fff',
        padding: '10px 15px',
        borderRadius: '5px',
        opacity: 0.9,
        transition: 'opacity 0.3s ease-in-out',
    };

    return (
        <>
            <button className="col-3 border-0 bg-transparent mx-auto" onClick={() => handleCopyClick(test2Copy)}>
                {type === 'TITLE' && <i className="bi bi-copy d-none d-lg-flex" style={{ fontSize: '1.5rem' }}></i>}
                {type === 'URL' && (
                    <>
                        <i className="bi bi-share-fill d-none d-lg-flex" style={{ fontSize: '1.5rem' }}></i>
                        <span className='d-lg-none text-nowrap'>Copy URL</span>
                    </>
                )}
            </button>
            {copySuccess && (<div style={popupStyle}>{msg}</div>)}
        </>
    );
};

export default CopyToClipboardButton;
