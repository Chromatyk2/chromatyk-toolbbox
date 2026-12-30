import { useEffect, useRef, useState } from "react";
import "./dropdown.css";

export default function Dropdown({ value, options, onChange, disabled = false, className = "", ariaLabel }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const selected = options.find(option => option.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return undefined;
    const close = event => {
      if (root.current && !root.current.contains(event.target)) setOpen(false);
    };
    const keydown = event => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", keydown);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", keydown);
    };
  }, [open]);

  return (
    <div className={`custom-dropdown ${className} ${open ? "is-open" : ""}`} ref={root}>
      <button type="button" className="custom-dropdown-trigger" aria-haspopup="listbox" aria-expanded={open} aria-label={ariaLabel} disabled={disabled} onClick={() => setOpen(current => !current)}>
        <span>{selected?.label ?? value}</span><span className="custom-dropdown-chevron">▾</span>
      </button>
      {open && !disabled && <div className="custom-dropdown-menu" role="listbox">
        {options.map(option => <button type="button" role="option" aria-selected={option.value === value} className={`custom-dropdown-option ${option.value === value ? "is-selected" : ""}`} key={option.value} onClick={() => { onChange(option.value); setOpen(false); }}>
          {option.label}
        </button>)}
      </div>}
    </div>
  );
}
