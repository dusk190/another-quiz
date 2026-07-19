function CustomCheckbox({ checked, onChange }) {
  return (
    <button 
      type="button"
      className={`custom-checkbox ${checked ? 'custom-checkbox--checked' : ''}`}
      onClick={onChange}
      style={{
        width: '30px',
        height: '30px',
        borderRadius: '50%',
        border: '2px solid #999',
        backgroundColor: checked ? '#4CAF50' : '#fff',
        cursor: 'pointer',
        transition: 'background-color 0.2s'
      }}
    />
  );
}

export default CustomCheckbox