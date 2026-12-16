"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Triangle } from "@/components/ui/Arrow";

// Space kept free at the top (mobile header) when deciding to open upwards.
const HEADER_ROOM = 72;

/**
 * Fully styled select (listbox pattern): a button that opens a list of
 * options. Keyboard: Arrow Up/Down, Home/End, Enter/Space to pick, Escape to
 * close, and typing a letter jumps to the matching option.
 *
 * @param options   Array of strings.
 * @param value     Selected option ("" for none).
 * @param onChange  Called with the picked option.
 */
export function ServiceSelect({
  options,
  value,
  onChange,
  placeholder = "Select",
  name,
  label,
  invalid = false,
  describedBy,
  onTouched,
  buttonRef: externalRef,
  className = "",
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  // Which side the list opens to, depending on where there is room.
  const [placement, setPlacement] = useState("down");
  const listRef = useRef(null);
  const rootRef = useRef(null);
  const innerRef = useRef(null);
  const buttonRef = externalRef ?? innerRef;
  const id = useId();
  const listId = `${id}-list`;

  // Click outside closes.
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!rootRef.current?.contains(e.target)) close();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Closing counts as "the user is done with this field".
  function close() {
    setOpen(false);
    onTouched?.();
  }

  // The list opens downwards unless it does not fit there and there is more
  // room above. It is measured while hidden, right before showing it.
  function choosePlacement() {
    const list = listRef.current;
    if (!list) return "down";
    // A hidden list has no offsetParent and no height: show it for the measure.
    const wasHidden = list.hidden;
    list.hidden = false;
    const anchor = list.offsetParent;
    const height = list.offsetHeight + 8;
    list.hidden = wasHidden;
    if (!anchor) return "down";
    const rect = anchor.getBoundingClientRect();
    const viewport = window.visualViewport?.height ?? window.innerHeight;
    const below = viewport - rect.bottom;
    const above = rect.top - HEADER_ROOM;
    return height > below && above > below ? "up" : "down";
  }

  function openList() {
    setPlacement(choosePlacement());
    setActive(Math.max(0, options.indexOf(value)));
    setOpen(true);
  }

  function pick(option) {
    onChange(option);
    close();
    buttonRef.current?.focus();
  }

  function onKeyDown(e) {
    const last = options.length - 1;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!open) return openList();
        setActive((i) => Math.min(last, i + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        if (!open) return openList();
        setActive((i) => Math.max(0, i - 1));
        break;
      case "Home":
        if (open) { e.preventDefault(); setActive(0); }
        break;
      case "End":
        if (open) { e.preventDefault(); setActive(last); }
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (!open) openList();
        else if (active >= 0) pick(options[active]);
        break;
      case "Escape":
        if (open) { e.preventDefault(); close(); }
        break;
      case "Tab":
        close();
        break;
      default:
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
          const from = open ? active + 1 : 0;
          const ordered = [...options.slice(from), ...options.slice(0, from)];
          const hit = ordered.find((o) => o.toLowerCase().startsWith(e.key.toLowerCase()));
          if (hit) {
            if (!open) setOpen(true);
            setActive(options.indexOf(hit));
          }
        }
    }
  }

  return (
    <div ref={rootRef} className={className}>
      {name && <input type="hidden" name={name} value={value} />}
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        onBlur={() => !open && onTouched?.()}
        aria-activedescendant={open && active >= 0 ? `${id}-opt-${active}` : undefined}
        data-cursor="ripple"
        onClick={() => (open ? close() : openList())}
        onKeyDown={onKeyDown}
        className={`flex w-full items-center justify-between gap-3 bg-transparent py-[0.25em] text-left outline-none ${
          invalid ? (value ? "text-danger" : "text-danger/60") : value ? "text-primary" : "text-primary/35"
        }`}
      >
        <span className="truncate">{value || placeholder}</span>
        <span
          aria-hidden
          className={`shrink-0 text-[0.5em] transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        >
          <Triangle direction="down" />
        </span>
      </button>

      <ul
        ref={listRef}
        id={listId}
        role="listbox"
        hidden={!open}
        className={`absolute inset-x-0 z-30 border-2 border-primary bg-light ${
          placement === "up" ? "bottom-[calc(100%+2px)]" : "top-[calc(100%+2px)]"
        }`}
      >
        {options.map((option, i) => {
          const selected = option === value;
          const highlighted = i === active;
          return (
            <li
              key={option}
              id={`${id}-opt-${i}`}
              role="option"
              aria-selected={selected}
              data-cursor="ripple"
              onPointerEnter={() => setActive(i)}
              onClick={() => pick(option)}
              className={`relative isolate flex cursor-pointer items-center justify-between px-[0.5em] py-[0.35em] text-[0.7em] transition-colors duration-200 ${
                i > 0 ? "border-t border-primary" : ""
              } ${highlighted ? "text-light" : selected ? "text-accent" : "text-primary"}`}
            >
              <span
                aria-hidden
                className={`absolute inset-0 -z-10 origin-bottom bg-accent transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  highlighted ? "scale-y-100" : "scale-y-0"
                }`}
              />
              {option}
              {selected && <span aria-hidden className="font-mono text-[0.7em]">[x]</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default ServiceSelect;
