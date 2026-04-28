import { useState } from 'react';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';

interface MyPopupProps {
  recipeId: string;
  userId: number; // Pass the user_id as a prop
}

function MyPopup({ recipeId, userId }: MyPopupProps) {
  const [show, setShow] = useState(false);
  const [reasonValue, setReasonValue] = useState('');
  const [comments, setComments] = useState('');

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const handleApproval = async (approvalStatus: string, rejectionReason?: string) => {
    try {
      const payload = {
        recipe_id: recipeId,
        user_id: userId,
        approval_status: approvalStatus,
        reason: rejectionReason || null, // Send reason for rejection if applicable
      };

      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/update_approval`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Failed to update approval status');
      }

      alert('Approval status updated successfully!');
      window.location.reload(); // Reload the page after successful approval/rejection
    } catch (error) {
      console.error('Error updating approval status:', error);
      alert('Failed to update approval status. Please try again.');
    }
  };

  const handleClear = () => {
    setReasonValue('');
    setComments('');
  };

  return (
    <div className="justify-content-center" style={{ width: '100%' }}>
      <Button className="m-2" variant="danger" onClick={handleShow}>
        Reject
      </Button>
      <Button variant="primary" onClick={() => handleApproval('approved')}>
        Approve
      </Button>
      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>Recipe Rejection</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div>
            <label htmlFor="reason" className="p-1">
              Reason:
            </label>
            <select
              name="reasons"
              id="reason"
              className="form-control"
              value={reasonValue}
              onChange={(e) => setReasonValue(e.target.value)}
            >
              <option value="">Select a reason</option>
              <option value="Duplicate">Duplicate</option>
              <option value="Not acceptable ingredient(s)">Not acceptable ingredient(s)</option>
              <option value="Inappropriate Image">Inappropriate Image</option>
              <option value="Derogatory signs or words usage">Derogatory signs or words usage</option>
              <option value="Insulting words or statements">Insulting words or statements</option>
              <option value="Inadequate instructions">Inadequate instructions</option>
              <option value="Misleading recipe title">Misleading recipe title</option>
              <option value="Negative descriptions of a person/place/organization">
                Negative descriptions of a person/place/organization
              </option>
              <option value="Inadequate descriptions">Inadequate descriptions</option>
              <option value="Unprofessional Language">Unprofessional Language</option>
              <option value="Missed steps in preparation process">Missed steps in preparation process</option>
              <option value="Unsafe cooking methods">Unsafe cooking methods</option>
              <option value="Other">Other</option>
            </select>
            <br />
            {reasonValue === 'Other' && (
              <>
                <label htmlFor="comments" className="p-1">
                  Comments:
                </label>
                <textarea
                  name="comments"
                  id="comments"
                  className="form-control"
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  style={{ width: '100%' }}
                ></textarea>
              </>
            )}
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="success"
            onClick={() => handleApproval('rejected', reasonValue === 'Other' ? comments : reasonValue)}
          >
            Save
          </Button>
          <Button variant="warning" onClick={handleClear}>
            Clear
          </Button>
          <Button variant="secondary" onClick={handleClose}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default MyPopup;
