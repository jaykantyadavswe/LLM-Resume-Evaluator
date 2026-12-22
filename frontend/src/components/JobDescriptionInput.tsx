interface JobDescriptionInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

const JobDescriptionInput = ({ value, onChange, disabled = false }: JobDescriptionInputProps) => {
  return (
    <div className="form-field job-description-field">
      <div className="field-heading">
        <span className="step-number">02</span>
        <div>
          <h3>Add the job description</h3>
          <p>We’ll compare the candidate against the role requirements.</p>
        </div>
      </div>
      <div className="textarea-wrap">
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          placeholder="Paste the job description here — responsibilities, qualifications, and skills..."
          rows={7}
          aria-label="Job description"
        />
        <span className="character-count">{value.length.toLocaleString()} characters</span>
      </div>
      <p className="field-footnote">Include required and preferred skills for a more useful comparison.</p>
    </div>
  );
};

export default JobDescriptionInput;
