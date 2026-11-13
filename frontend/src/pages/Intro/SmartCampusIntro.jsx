import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./SmartCampusIntro.css";

const INTRO_URL = "/intro/smart-campus-intro.html";
const NEXT_ROUTE = "/login";

export default function SmartCampusIntro() {
  const navigate = useNavigate();

  // Authentication
  const { logout } = useAuth();

  // References
  const iframeRef = useRef(null);
  const cleanupRef = useRef(() => {});
  const timerRef = useRef(null);
  const finishedRef = useRef(false);
  const autoEnteredRef = useRef(false);

  // States
  const [showChoices, setShowChoices] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [error, setError] = useState("");

  /* =========================================
     GO TO LOGIN PAGE
     ========================================= */

  const goToLogin = useCallback(() => {
    if (finishedRef.current) return;

    finishedRef.current = true;

    // Clear previous demo authentication session
    logout();

    // Start smooth exit animation
    setIsLeaving(true);

    // Navigate to Login Page after transition
    timerRef.current = window.setTimeout(() => {
      navigate(NEXT_ROUTE, { replace: true });
    }, 550);

  }, [navigate, logout]);

  /* =========================================
     CLEANUP
     ========================================= */

  useEffect(() => {
    return () => {
      cleanupRef.current();

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  /* =========================================
     REPLAY ORIGINAL INTRO
     ========================================= */

  const replayIntro = () => {
    try {
      const doc = iframeRef.current?.contentDocument;

      const replayButton = doc?.getElementById("replay");

      if (!replayButton) {
        setError("Unable to restart the introduction.");
        return;
      }

      // Reset automatic camera transition
      autoEnteredRef.current = false;

      // Hide final choice screen
      setShowChoices(false);

      // Restart original Three.js animation
      replayButton.click();

    } catch {
      setError("Unable to restart the introduction.");
    }
  };

  /* =========================================
     CONNECT ORIGINAL 3D ANIMATION
     ========================================= */

  const handleIntroLoad = () => {
    cleanupRef.current();
    cleanupRef.current = () => {};

    autoEnteredRef.current = false;

    const frame = iframeRef.current;

    let doc;
    let win;

    try {
      doc = frame?.contentDocument;
      win = frame?.contentWindow;

    } catch {
      setError("Unable to access the 3D introduction.");
      return;
    }

    // Original Claude HTML elements
    const stage = doc?.getElementById("stage");
    const enterButton = doc?.getElementById("enter");
    const finalScreen = doc?.getElementById("final");
    const externalLink = doc?.getElementById("openLink");

    // Validate original HTML
    if (
      !stage ||
      !enterButton ||
      !finalScreen ||
      !externalLink
    ) {
      setError(
        "The original introduction HTML was not found."
      );
      return;
    }

    // Check Three.js availability
    if (!win?.THREE) {
      setError(
        "Three.js could not load. Check your internet connection."
      );
      return;
    }

    /* =========================================
       HIDE ORIGINAL HTML CONTROLS
       ========================================= */

    const style = doc.createElement("style");

    style.textContent = `
      #skip,
      #enter,
      #final {
        opacity: 0 !important;
        pointer-events: none !important;
      }
    `;

    doc.head.appendChild(style);

    /* =========================================
       PREVENT EXTERNAL NAVIGATION
       ========================================= */

    const preventExternalLink = (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();

      goToLogin();
    };

    externalLink.addEventListener(
      "click",
      preventExternalLink,
      true
    );

    /* =========================================
       DETECT INTRO COMPLETION
       ========================================= */

    const observer = new MutationObserver(() => {
      if (finalScreen.classList.contains("show")) {
        // Show Replay Intro and Go to Login buttons
        setShowChoices(true);
      }
    });

    observer.observe(finalScreen, {
      attributes: true,
      attributeFilter: ["class"],
    });

    /* =========================================
       AUTOMATIC CAMERA TRANSITION
       ========================================= */

    const autoEnterTimer = window.setInterval(() => {
      if (
        !autoEnteredRef.current &&
        !enterButton.disabled &&
        !stage.classList.contains("leaving")
      ) {
        autoEnteredRef.current = true;

        // Start original camera movement
        enterButton.click();
      }
    }, 150);

    /* =========================================
       CLEANUP EVENT LISTENERS
       ========================================= */

    cleanupRef.current = () => {
      window.clearInterval(autoEnterTimer);

      observer.disconnect();

      externalLink.removeEventListener(
        "click",
        preventExternalLink,
        true
      );

      style.remove();
    };
  };

  /* =========================================
     RENDER INTRO
     ========================================= */

  return (
    <main
      className={`native-campus-intro ${
        isLeaving ? "native-campus-intro--leaving" : ""
      }`}
      aria-label="Smart Campus OS 3D Introduction"
    >

      {error ? (

        /* =====================================
           ERROR FALLBACK
        ===================================== */

        <div className="native-campus-intro__error">

          <h1>SMART CAMPUS OS</h1>

          <p>{error}</p>

          <button
            type="button"
            onClick={goToLogin}
          >
            Go to Login Page
          </button>

        </div>

      ) : (

        <>

          {/* =====================================
              ORIGINAL 3D CAMPUS ANIMATION
          ===================================== */}

          <iframe
            ref={iframeRef}
            src={INTRO_URL}
            title="Smart Campus OS 3D Introduction"
            className="native-campus-intro__scene"
            onLoad={handleIntroLoad}
            loading="eager"
          />

          {/* =====================================
              SKIP INTRO BUTTON
          ===================================== */}

          {!showChoices && (

            <button
              type="button"
              className="native-campus-intro__skip"
              onClick={goToLogin}
            >
              Skip Intro

              <span aria-hidden="true">
                →
              </span>
            </button>

          )}

          {/* =====================================
              FINAL INTRO SCREEN
          ===================================== */}

          {showChoices && (

            <div className="native-campus-intro__decision">

              <div className="native-campus-intro__card">

                <span className="native-campus-intro__eyebrow">
                  EXPERIENCE COMPLETE
                </span>

                <h1>
                  WELCOME TO SMART CAMPUS OS
                </h1>

                <p>
                  Your intelligent campus journey begins here.
                </p>

                {/* Final action buttons */}

                <div className="native-campus-intro__actions">

                  {/* Replay Intro */}

                  <button
                    type="button"
                    className="native-campus-intro__replay"
                    onClick={replayIntro}
                  >
                    <span aria-hidden="true">
                      ↻
                    </span>

                    Replay Intro
                  </button>

                  {/* Go to Login */}

                  <button
                    type="button"
                    className="native-campus-intro__login"
                    onClick={goToLogin}
                  >
                    Go to Login Page

                    <span aria-hidden="true">
                      →
                    </span>
                  </button>

                </div>

              </div>

            </div>

          )}

        </>

      )}

    </main>
  );
}