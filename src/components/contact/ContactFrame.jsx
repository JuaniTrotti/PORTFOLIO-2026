"use client";

import { asset } from "@/lib/asset";
import Image from "next/image";
import { useRef, useState } from "react";
import { CanvasFrame } from "@/components/canvas";
import { ClipReveal, MaskedText, RiseIn } from "@/components/home/reveal";
import { sendContact } from "@/lib/contact";
import { ServiceSelect } from "./ServiceSelect";
import { Arrow } from "@/components/ui/Arrow";

const SERVICES = [
  "Web development",
  "UI / UX design",
  "3D & motion",
  "Something else",
];

const EMAIL_RE =
  /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

function validateEmail(value) {
  const v = value.trim();
  if (!v) return "Enter your email.";
  if (v.length > 254 || v.includes("..") || !EMAIL_RE.test(v))
    return "That doesn't look like an email. Try name@domain.com";
  return "";
}

function validateService(value) {
  return value ? "" : "Choose the service you need.";
}

// Bracketed field: `[ ... ]` with a rule underneath.
const FIELD =
  "relative flex items-center border-b-2 transition-colors duration-200 font-inter font-medium tracking-[-0.05em] text-[min(8vw,6vh)] leading-none md:text-[min(3.4vw,6vh,64px)]";
const CONTROL =
  "w-full min-w-0 bg-transparent py-[0.25em] outline-none";

// Error: the whole field turns red (rule, brackets, text, arrow) with a faint tint.
const fieldClass = (error) =>
  `${FIELD} ${error ? "border-danger bg-danger/5 text-danger" : "border-primary"}`;

/** Error text under a field. The slot is always reserved: no layout jump. */
function FieldError({ id, children }) {
  return (
    <p
      id={id}
      aria-live="polite"
      className="mt-2 min-h-[1.4em] font-mono text-[11px] uppercase leading-[1.4] tracking-[0.02em] text-danger md:text-[clamp(10px,0.75vw,13px)]"
    >
      {children}
    </p>
  );
}

function Bracket({ children }) {
  return (
    <span aria-hidden className="select-none px-[0.3em]">
      {children}
    </span>
  );
}

/**
 * "Contact me" frame: title and a two-field form (email + service select)
 * with a send button. The backend only needs `{ email, service }`.
 */
export function ContactFrame({ x = 3200, y = 2000 }) {
  const [email, setEmail] = useState("");
  const [service, setService] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  // A field shows its error once the user has left it (or tried to submit);
  // after that it validates live, so the error clears the moment it is fixed.
  const [touched, setTouched] = useState({ email: false, service: false });
  const emailRef = useRef(null);
  const serviceRef = useRef(null);

  const emailMessage = validateEmail(email);
  const serviceMessage = validateService(service);
  const emailError = touched.email ? emailMessage : "";
  const serviceError = touched.service ? serviceMessage : "";
  const canSubmit = !emailMessage && !serviceMessage && status !== "sending";

  const touch = (field) => setTouched((t) => (t[field] ? t : { ...t, [field]: true }));

  async function onSubmit(event) {
    event.preventDefault();
    if (status === "sending") return;
    if (emailMessage || serviceMessage) {
      setTouched({ email: true, service: true });
      (emailMessage ? emailRef : serviceRef).current?.focus();
      return;
    }
    setStatus("sending");
    try {
      await sendContact({ email: email.trim(), service });
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  function reset() {
    setEmail("");
    setService("");
    setTouched({ email: false, service: false });
    setStatus("idle");
  }

  return (
    <CanvasFrame
      x={x}
      y={y}
      snap
      name="contact"
      className="bg-light text-primary"
      scrollClassName="z-10 min-h-svh"
      style={{
        "--m": "calc(max(0px, (100vw - 1920px) / 2) + min(4.1667vw, 80px))",
      }}
    >
      <div
        className="relative flex h-full w-full flex-col overflow-hidden max-md:overflow-visible pt-[60px] pb-[60px] pr-[var(--m)] max-md:h-auto max-md:min-h-svh max-md:pt-24 max-md:pb-10 md:pr-[calc(37.5%+min(4.1667vw,80px))]"
        style={{ paddingLeft: "var(--m)" }}
      >
        {/* Photo: right 37.5% (3 of 8 columns), full height, bleeding to the frame
            edges. On mobile it is a block between the subtitle and the form. */}
        <ClipReveal className="pointer-events-none absolute inset-y-0 right-0 w-[37.5%] overflow-hidden max-md:static max-md:order-3 max-md:mt-8 max-md:aspect-[4/5] max-md:w-full">
          <Image
            src={asset("/recursos/CONTACTME.jpg")}
            alt="Juan Ignacio Trotti mirando su celular, esperando tu mensaje"
            fill
            sizes="(max-width: 767px) 100vw, (min-width: 1920px) 720px, 38vw"
            quality={90}
            className="object-cover object-[48%_50%]"
          />
        </ClipReveal>

        <h2 className="relative z-10 shrink-0 font-arimo font-bold text-primary leading-[0.9] tracking-[-0.05em] whitespace-nowrap text-[min(8.3333vw,120px)] max-md:text-[13vw]">
          <MaskedText>CONTACT ME</MaskedText>
        </h2>

        <p className="mt-[3vh] font-inter font-semibold leading-[1] tracking-[-0.05em] text-[min(5.5vw,4vh)] max-md:text-[6.5vw] md:whitespace-nowrap md:text-[min(2.4vw,4.4vh,48px)]">
          <MaskedText delay={0.12}>
            Waiting for <span className="text-accent">your message.</span>
          </MaskedText>
        </p>

        <div className="mt-auto shrink-0 max-md:order-4 max-md:pt-8">
          {/* Form: stuck to the bottom margin. */}
          <RiseIn delay={0.2} className="flex flex-col">
            {status === "sent" ? (
              <div className="flex min-h-[28vh] flex-1 flex-col justify-between">
                <p className="font-inter font-semibold leading-[1] tracking-[-0.05em] text-accent text-[min(9vw,6vh)] md:text-[min(3.4vw,6vh,64px)]">
                  Thanks! Check your inbox.
                </p>
                <button
                  type="button"
                  data-cursor="ripple"
                  data-canvas-interactive
                  onClick={reset}
                  className="self-start font-mono text-[clamp(11px,0.9vw,15px)] uppercase underline underline-offset-4"
                >
                  [ Send another ]
                </button>
              </div>
            ) : (
              <form
                onSubmit={onSubmit}
                noValidate
                data-canvas-interactive
                className="flex flex-1 flex-col gap-[2vh]"
              >
                {/* Email */}
                <div>
                  <label htmlFor="contact-email" className="sr-only">
                    Your email
                  </label>
                  <span className={fieldClass(emailError)}>
                    <Bracket>[</Bracket>
                    <input
                      id="contact-email"
                      ref={emailRef}
                      type="email"
                      name="email"
                      autoComplete="email"
                      inputMode="email"
                      maxLength={254}
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onBlur={() => touch("email")}
                      placeholder="Your email"
                      aria-invalid={Boolean(emailError)}
                      aria-describedby="contact-email-error"
                      className={`${CONTROL} ${
                        emailError ? "placeholder:text-danger/60" : "placeholder:text-primary/35"
                      }`}
                    />
                    <Bracket>]</Bracket>
                  </span>
                  <FieldError id="contact-email-error">{emailError}</FieldError>
                </div>

                {/* Service */}
                <div>
                  <span className={fieldClass(serviceError)}>
                    <Bracket>[</Bracket>
                    <ServiceSelect
                      name="service"
                      label="Service you need"
                      options={SERVICES}
                      value={service}
                      onChange={setService}
                      onTouched={() => touch("service")}
                      buttonRef={serviceRef}
                      placeholder="Select a service"
                      invalid={Boolean(serviceError)}
                      describedBy="contact-service-error"
                      className="min-w-0 flex-1"
                    />
                    <Bracket>]</Bracket>
                  </span>
                  <FieldError id="contact-service-error">{serviceError}</FieldError>
                </div>

                {/* Send */}
                <button
                  type="submit"
                  disabled={!canSubmit}
                  aria-busy={status === "sending"}
                  data-cursor="ripple"
                  className="mt-auto flex w-full items-center justify-center gap-3 bg-accent py-[2.2vh] font-inter font-semibold uppercase tracking-[-0.02em] text-light transition-colors duration-300 hover:bg-primary disabled:cursor-not-allowed disabled:bg-primary/15 disabled:text-primary/40 text-[min(4vw,2.4vh)] md:text-[clamp(15px,min(1.3vw,2.4vh),24px)]"
                >
                  {status === "sending" ? "Sending…" : "Send"}
                  <Arrow />
                </button>
                {status === "error" && (
                  <p role="alert" className="font-mono text-[11px] uppercase text-danger md:text-[clamp(10px,0.75vw,13px)]">
                    Couldn&apos;t send your message. Check your connection and try again.
                  </p>
                )}
              </form>
            )}
          </RiseIn>
        </div>
      </div>
    </CanvasFrame>
  );
}

export default ContactFrame;
