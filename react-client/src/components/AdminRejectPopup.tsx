import { useState } from 'react';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';

function MyPopup() {
  
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const [reasonValue, setreasonValue] = useState('');


  return (
    <div className='justify-content-center' style={{width:'100%'}}>
      <Button className='m-2' variant="danger" onClick={handleShow}>
        Reject
      </Button>
      <Button variant="primary">
        Approve
      </Button>
      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>Recipe Rejection</Modal.Title>
        </Modal.Header>
        <Modal.Body>
        <div >
                <label htmlFor="" className='p-1'>Reason:</label>
                <select name="reasons" id="reason" itemType='text' value={reasonValue}>
                    <option value=""></option>
                    <option value="Duplicate">Duplicate</option>
                    <option value="Not acceptable ingredient(s)">Not acceptable ingredient(s)</option>
                    <option value="Inappropriate Image">Inappropriate Image</option>
                    <option value="Derogatory sighs or words usage">Derogatory sighs or words usage</option>
                    <option value="Insulting words or statements">Insulting words or statements</option>
                    <option value="Inadequate instructions">Inadequate instructions</option>
                    <option value="Misleading recipe title">Misleading recipe title</option>
                    <option value="Negative descriptions of a person/place/organization">Negative descriptions of a person/place/organization</option>
                    <option value="Inadequate descriptions">Inadequate descriptions</option>
                    <option value="Unprofessional Language">Unprofessional Language</option>
                    <option value="Missed steps in preparation process">Missed steps in preparation process</option>
                    <option value="Unsafe cooking methods">Unsafe cooking methods</option>
                </select>
                <br />
                <label htmlFor="" className='p-1'>Comments:</label>
                <textarea name="" id="" className='d-flex-inline' style={{ width: 'auto' }}></textarea>
            </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="success">Save</Button>
          <Button variant='warning'>Clear</Button>
          <Button variant="secondary" onClick={handleClose}>Close</Button>
        </Modal.Footer>
      </Modal>
      </div>
  );
}

export default MyPopup;