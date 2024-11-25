import React, { useRef } from 'react';
import Popup from 'reactjs-popup';
// import 'reactjs-popup/dist/index.css';

const MyPopup = () => (
  <Popup trigger={<button className='btn btn-danger'>Reject</button>} modal>
    <div className='m-2 p-1 border border-3 border-dark rounded' style={{ backgroundColor: 'primary' }}>
      <h4 className='text-center'>Recipe Rejection</h4>
      <label htmlFor="" className='p-1'>Reason:</label>
      <select name="reasons" id="reason" itemType='text' >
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
      <textarea name="" id="" className='d-flex-inline' style={{ width: '80%' }}></textarea>
      <div className='justify-content-last' style={{ width: '100%' }}>
        <button className='btn btn-success m-1'>Save</button>
        <button className='btn btn-warning m-1' >Clear</button>
      </div>
    </div>
  </Popup>
);


export default MyPopup;