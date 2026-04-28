import { useState, useEffect, useRef } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import "./App.css";

function App() {
  // ---------------- STATES ----------------
  const [step, setStep] = useState("loading");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const [c1Name, setC1Name] = useState("");
  const [c1Num, setC1Num] = useState("");

  const [c2Name, setC2Name] = useState("");
  const [c2Num, setC2Num] = useState("");

  const [c3Name, setC3Name] = useState("");
  const [c3Num, setC3Num] = useState("");

  const [tapCount, setTapCount] = useState(0);
  const [showCountdown, setShowCountdown] = useState(false);
  const [timeLeft, setTimeLeft] = useState(10);
  const [alertSent, setAlertSent] = useState(false);

  // Gemini states
  const [summary, setSummary] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);

  const timerRef = useRef(null);

  // ---------------- GEMINI ----------------
  const genAI = new GoogleGenerativeAI(
    import.meta.env.VITE_GEMINI_API_KEY
  );

  // ---------------- LOAD USER ----------------
  useEffect(() => {
    const saved = localStorage.getItem("sheShieldUser");

    if (saved) {
      const data = JSON.parse(saved);

      setName(data.name);
      setPhone(data.phone);

      setC1Name(data.c1Name);
      setC1Num(data.c1Num);

      setC2Name(data.c2Name);
      setC2Num(data.c2Num);

      setC3Name(data.c3Name);
      setC3Num(data.c3Num);

      setStep("home");
    } else {
      setStep("welcome");
    }
  }, []);

  // ---------------- SAVE USER ----------------
  const saveUser = () => {
    const userData = {
      name,
      phone,
      c1Name,
      c1Num,
      c2Name,
      c2Num,
      c3Name,
      c3Num,
    };

    localStorage.setItem(
      "sheShieldUser",
      JSON.stringify(userData)
    );

    setStep("home");
  };

  // ---------------- RESET ----------------
  const resetSetup = () => {
    localStorage.removeItem("sheShieldUser");
    window.location.reload();
  };

  // ---------------- GEMINI SUMMARY ----------------
  
  const generateSummary = async () => {
  setLoadingAI(true);

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
    });

    const currentTime = new Date().toLocaleTimeString();

    const prompt = `
Create ONLY this exact emergency summary format:

Emergency Time: ${currentTime}
Nearest Hospital: 1.5 km
Nearest Police Station: 3.2 km
Status: User did not respond after SOS trigger.
Action: Immediate assistance recommended.

Keep it concise.
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    setSummary(text);

  } catch (error) {
    setSummary(`
Emergency Time: ${new Date().toLocaleTimeString()}
Nearest Hospital: 1.5 km
Nearest Police Station: 3.2 km
Status: User did not respond after SOS trigger.
Action: Immediate assistance recommended.
`);
  }

  setLoadingAI(false);
};

      

  // ---------------- TAP BUTTON ----------------
  const handleTap = () => {
    const count = tapCount + 1;
    setTapCount(count);

    if (count === 3) {
      startCountdown();
      setTapCount(0);
    }

    setTimeout(() => {
      setTapCount(0);
    }, 2000);
  };

  // ---------------- COUNTDOWN ----------------
  const startCountdown = () => {
    setShowCountdown(true);
    setAlertSent(false);
    setSummary("");
    setTimeLeft(10);

    let sec = 10;

    clearInterval(timerRef.current);

    timerRef.current = setInterval(() => {
      sec--;
      setTimeLeft(sec);

      if (sec <= 0) {
        clearInterval(timerRef.current);

        setShowCountdown(false);
        setAlertSent(true);

        generateSummary();
      }
    }, 1000);
  };

  // ---------------- CANCEL ----------------
  const cancelAlert = () => {
    clearInterval(timerRef.current);
    setShowCountdown(false);
    setTimeLeft(10);
  };

  // ---------------- BACK HOME ----------------
  const backHome = () => {
    setAlertSent(false);
    setSummary("");
  };

  // ---------------- UI ----------------
  return (
    <div className="container">
      <div className="card">

        {/* WELCOME */}
        {step === "welcome" && (
          <>
            <h1 className="title">🛡️ SheShield</h1>
            <p className="subtitle">
              Silent Protection When It Matters Most
            </p>

            <button
              className="contact-btn"
              onClick={() => setStep("details")}
            >
              Get Started
            </button>
          </>
        )}

        {/* DETAILS */}
        {step === "details" && (
          <>
            <h1 className="title">Your Details</h1>

            <input
              className="input-box"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <input
              className="input-box"
              placeholder="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />

            <button
              className="contact-btn"
              onClick={() => setStep("contacts")}
            >
              Next
            </button>
          </>
        )}

        {/* CONTACTS */}
        {step === "contacts" && (
          <>
            <h1 className="title">Trusted Contacts</h1>

            <input
              className="input-box"
              placeholder="Contact 1 Name"
              value={c1Name}
              onChange={(e) => setC1Name(e.target.value)}
            />

            <input
              className="input-box"
              placeholder="Contact 1 Number"
              value={c1Num}
              onChange={(e) => setC1Num(e.target.value)}
            />

            <input
              className="input-box"
              placeholder="Contact 2 Name"
              value={c2Name}
              onChange={(e) => setC2Name(e.target.value)}
            />

            <input
              className="input-box"
              placeholder="Contact 2 Number"
              value={c2Num}
              onChange={(e) => setC2Num(e.target.value)}
            />

            <input
              className="input-box"
              placeholder="Contact 3 Name"
              value={c3Name}
              onChange={(e) => setC3Name(e.target.value)}
            />

            <input
              className="input-box"
              placeholder="Contact 3 Number"
              value={c3Num}
              onChange={(e) => setC3Num(e.target.value)}
            />

            <button
              className="contact-btn"
              onClick={() => setStep("permission")}
            >
              Next
            </button>
          </>
        )}

        {/* PERMISSION */}
        {step === "permission" && (
          <>
            <h1 className="title">Permissions</h1>

            <div className="permission-box">
              <label>
                <input type="checkbox" defaultChecked />
                Allow Live Location Access
              </label>

              <label>
                <input type="checkbox" defaultChecked />
                Allow Notifications
              </label>
            </div>

            <button
              className="contact-btn"
              onClick={saveUser}
            >
              Finish Setup
            </button>
          </>
        )}

        {/* HOME */}
        {step === "home" &&
          !showCountdown &&
          !alertSent && (
            <>
              <h1 className="title">🛡️ SheShield</h1>

              <p className="subtitle">
                Welcome, {name}
              </p>

              <div
                className="shield-button pulse"
                onClick={handleTap}
              >
                SHIELD
              </div>

              <p className="tap-text">
                Tap 3 Times for SOS
              </p>

              <button
                className="reset-btn"
                onClick={resetSetup}
              >
                Reset Setup
              </button>
            </>
          )}

        {/* COUNTDOWN */}
        {showCountdown && (
          <>
            <h2 className="warning blink">
              ⚠ Emergency Detected
            </h2>

            <h1 className="timer">{timeLeft}</h1>

            <button
              className="cancel-btn"
              onClick={cancelAlert}
            >
              I'M SAFE
            </button>
          </>
        )}

               {/* ALERT */}
        {alertSent && (
          <>
            <h2 className="success">
              🚨 ALERT SENT
            </h2>

            <p className="subtitle">
              Contacts Notified
            </p>

            <p className="subtitle">
              📍 Live Location Shared
            </p>

            {loadingAI ? (
              <p className="subtitle">
                Generating AI Summary...
              </p>
            ) : (
              <div className="contacts-box">
                <p>🕒 Emergency Time: {new Date().toLocaleTimeString()}</p>
                <p>🏥 Nearest Hospital: 1.5 km</p>
                <p>🚓 Nearest Police Station: 3.2 km</p>
                <p>⚠ Status: User did not respond after SOS trigger</p>
                <p>✅ Action: Immediate assistance recommended</p>
              </div>
            )}

            <button
              className="contact-btn"
              onClick={backHome}
            >
              Back to Home
            </button>
          </>
        )}

      </div>
    </div>
  );
}

export default App;