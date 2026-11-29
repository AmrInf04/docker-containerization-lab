export default function Field({ label, error, ...inputProps }) {
  return (
    <label>
      {label}
      <input aria-invalid={Boolean(error)} {...inputProps} />
      {error && <small role="alert">{error}</small>}
    </label>
  );
}
