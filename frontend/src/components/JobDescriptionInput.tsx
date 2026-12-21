
interface JobDescriptionInputProps {
  value: string;
  onChange: (value: string) => void;
}

const JobDescriptionInput = ({
  value,
  onChange,
}: JobDescriptionInputProps) => {
  return (
    <div>
      <h2 className="mb-3 text-lg font-semibold">
        2. Enter job description
      </h2>

      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Paste the complete job description here..."
        rows={9}
        className="w-full resize-y rounded-xl border border-slate-300 p-4 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
      />
    </div>
  );
};

export default JobDescriptionInput;
