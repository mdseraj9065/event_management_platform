export default function RegistrationFields({ fields, answers, onChange }) {
  const cls = "mt-1 w-full rounded-lg border p-3";

  return fields.map((f) => {
    const value =
      f.type === "checkbox"
        ? Array.isArray(answers[f.name])
          ? answers[f.name]
          : []
        : typeof answers[f.name] === "string"
          ? answers[f.name]
          : "";

    const id = `field-${f.name}`;

    const attrs = {
      id,
      value,
      required: f.required,
      onChange: (e) => onChange(f.name, e.target.value),
      className: cls,
    };

    return (
      <fieldset key={f.name} className="space-y-2">
        <legend className="font-medium">
          {f.label}
          {f.required ? " *" : ""}
        </legend>

        {f.type === "textarea" ? (
          <textarea
            {...attrs}
            minLength={f.minLength}
            maxLength={f.maxLength}
          />
        ) : f.type === "select" ? (
          <select {...attrs}>
            <option value="">Choose…</option>

            {(f.options || []).map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ) : ["radio", "checkbox"].includes(f.type) ? (
          (f.options || []).map((o) => (
            <label key={o} className="flex gap-2 items-center">
              <input
                type={f.type}
                name={f.name}
                checked={f.type === "radio" ? value === o : value.includes(o)}
                required={f.type === "radio" && f.required}
                onChange={(e) =>
                  onChange(
                    f.name,
                    f.type === "radio"
                      ? o
                      : e.target.checked
                        ? [...value, o]
                        : value.filter((x) => x !== o),
                  )
                }
              />

              {o}
            </label>
          ))
        ) : (
          <input
            {...attrs}
            type={f.type === "phone" ? "tel" : f.type}
            min={f.min}
            max={f.max}
            minLength={f.minLength}
            maxLength={f.maxLength}
            step={f.type === "number" ? "any" : undefined}
            pattern={f.type === "phone" ? "\\+?[0-9 ()\\-]{7,20}" : undefined}
          />
        )}
      </fieldset>
    );
  });
}
