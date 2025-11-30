"use client";

import { useState, useEffect } from "react";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

export default function Home() {
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [vote, setVote] = useState("");
  const [results, setResults] = useState({ optionA: 0, optionB: 0 });
  const [canShowResults, setCanShowResults] = useState(false);
  const releaseTime = new Date("2025-11-26T20:00:00");

  const handleNext = () => {
    if (!name || !surname) {
      alert("Unesi ime i prezime!");
      return;
    }
    setStep(2);
  };

  const handleVote = async (option: string) => {
    try {
      const res = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, surname, vote: option }),
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
        return;
      }
      setVote(option);
      setSubmitted(true);
    } catch (err) {
      alert("Greška prilikom slanja glasa.");
    }
  };

  useEffect(() => {
    const now = new Date();
    setCanShowResults(now >= releaseTime);

    const fetchResults = async () => {
      const res = await fetch("/api/vote");
      const data = await res.json();
      setResults(data.results);
    };

    fetchResults();
    const interval = setInterval(fetchResults, 5000);
    return () => clearInterval(interval);
  }, []);

  const pieData = {
    labels: ["Decak", "Devojcica"],
    datasets: [
      {
        label: "Glasovi",
        data: [results.optionA, results.optionB],
        backgroundColor: ["#36A2EB", "#FF6384"],
      },
    ],
  };

  const pieOptions = {
    plugins: {
      legend: {
        labels: {
          font: {
            size: 20
          },
        },
      },
    },
  };

  const fadeStyle = {
    transition: "opacity 0.7s ease, transform 0.7s ease",
    opacity: 1,
    transform: "translateY(0)",
  };
  const hiddenStyle = {
    opacity: 0,
    transform: "translateY(20px)",
  };

  const slideInLeft = {
    transform: step === 2 ? "translateX(0)" : "translateX(-100vw)",
    opacity: step === 2 ? 1 : 0,
    transition: "all 0.8s ease-out",
  };

  const slideInRight = {
    transform: step === 2 ? "translateX(0)" : "translateX(100vw)",
    opacity: step === 2 ? 1 : 0,
    transition: "all 0.8s ease-out",
  };

  const getThankYouMessage = () => {
    if (name.trim().toLowerCase() === "dragana" && surname.trim().toLowerCase() === "luketic") {
      return "Hvala Baba";
    }
    return `Hvala na glasu, ${name} ${surname}!`;
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundImage: 'url("/background.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        fontFamily: "Cursive, serif",
        color: "#fff",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        padding: "2rem",
      }}
    >
      {/* Korak 1: Ime + Prezime */}
      <div style={step === 1 ? fadeStyle : hiddenStyle}>
        {step === 1 && !submitted && (
          <div
            style={{
              backgroundColor: "rgba(0,0,0,0.6)",
              padding: "3rem",
              borderRadius: "1rem",
              display: "inline-block",
            }}
          >
            <h1 style={{ fontSize: "3rem", marginBottom: "2rem" }}>
              Unesite ime i prezime
            </h1>
            <input
              placeholder="Ime"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{
                fontSize: "1.5rem",
                marginRight: "1rem",
                padding: "0.5rem",
                textAlign: "center",
              }}
            />
            <input
              placeholder="Prezime"
              value={surname}
              onChange={(e) => setSurname(e.target.value)}
              style={{
                fontSize: "1.5rem",
                padding: "0.5rem",
                textAlign: "center",
              }}
            />
            <div style={{ marginTop: "2rem" }}>
              <button
                onClick={handleNext}
                style={{
                  fontSize: "1.5rem",
                  padding: "0.5rem 2rem",
                  cursor: "pointer",
                }}
              >
                Dalje
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Korak 2: Glasanje */}
      <div style={step === 2 ? fadeStyle : hiddenStyle}>
        {step === 2 && !submitted && (
          <div style={{ display: "flex", width: "100vw", height: "100vh" }}>
            <div
              style={{
                flex: 1,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                ...slideInLeft,
              }}
            >
              <img
                src="/optionA.jpg"
                alt="Decak"
                width={250}
                height={250}
                style={{ cursor: "pointer", objectFit: "cover" }}
                onClick={() => handleVote("optionA")}
              />
            </div>

            <div
              style={{
                flex: 1,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                ...slideInRight,
              }}
            >
              <img
                src="/optionB.jpg"
                alt="Devojcica"
                width={250}
                height={250}
                style={{ cursor: "pointer", objectFit: "cover" }}
                onClick={() => handleVote("optionB")}
              />
            </div>
          </div>
        )}
      </div>

      {/* Nakon glasanja */}
      {submitted && (
        <div style={{ textAlign: "center" }}>
          <h2 style={{ fontSize: "3rem" }}>{getThankYouMessage()}</h2>
          {canShowResults ? (
            <div style={{ maxWidth: "500px", margin: "2rem auto" }}>
              <Pie data={pieData} options={pieOptions} />
            </div>
          ) : (
            <p style={{ fontSize: "1.5rem" }}>
              Rezultati će biti objavljeni u sredu u 20h.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
