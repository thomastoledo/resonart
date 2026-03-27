import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

type BaseFieldProps = {
  label: string;
  hint?: string;
  error?: string;
};

type InputFieldProps = BaseFieldProps & InputHTMLAttributes<HTMLInputElement>;
type TextareaFieldProps = BaseFieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>;

export function InputField({ label, hint, error, ...props }: InputFieldProps) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...props} />
      {hint ? <span className="muted">{hint}</span> : null}
      {error ? <span className="status error">{error}</span> : null}
    </label>
  );
}

export function TextareaField({ label, hint, error, ...props }: TextareaFieldProps) {
  return (
    <label className="field">
      <span>{label}</span>
      <textarea {...props} />
      {hint ? <span className="muted">{hint}</span> : null}
      {error ? <span className="status error">{error}</span> : null}
    </label>
  );
}
