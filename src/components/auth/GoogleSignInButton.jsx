import { useEffect, useRef } from "react";

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const googleScriptUrl = "https://accounts.google.com/gsi/client";

export default function GoogleSignInButton({ onCredential, onError, disabled = false, label = "signin_with" }) {
  const buttonRef = useRef(null);
  const handlersRef = useRef({ onCredential, onError, disabled });

  useEffect(() => {
    handlersRef.current = { onCredential, onError, disabled };
  }, [onCredential, onError, disabled]);

  useEffect(() => {
    if (!googleClientId || !buttonRef.current) return undefined;
    let active = true;

    function renderGoogleButton() {
      if (!active || !window.google?.accounts?.id || !buttonRef.current) return;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: (response) => {
          if (handlersRef.current.disabled) return;
          if (!response.credential) {
            handlersRef.current.onError(new Error("Google did not return a sign-in credential."));
            return;
          }
          handlersRef.current.onCredential(response.credential);
        },
        auto_select: false,
        cancel_on_tap_outside: true,
      });
      buttonRef.current.replaceChildren();
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: "outline",
        size: "large",
        shape: "rectangular",
        text: label,
        logo_alignment: "left",
        width: Math.min(buttonRef.current.clientWidth || 360, 400),
      });
    }

    const existingScript = document.querySelector(`script[src="${googleScriptUrl}"]`);
    if (window.google?.accounts?.id) {
      renderGoogleButton();
    } else if (existingScript) {
      existingScript.addEventListener("load", renderGoogleButton, { once: true });
    } else {
      const script = document.createElement("script");
      script.src = googleScriptUrl;
      script.async = true;
      script.defer = true;
      script.addEventListener("load", renderGoogleButton, { once: true });
      script.addEventListener("error", () => handlersRef.current.onError(new Error("Could not load Google sign-in. Check your connection and try again.")), { once: true });
      document.head.append(script);
    }

    return () => {
      active = false;
    };
  }, [label]);

  if (!googleClientId) return null;
  return <div className={`google-signin ${disabled ? "is-disabled" : ""}`} ref={buttonRef} aria-disabled={disabled} />;
}
