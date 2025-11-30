"use client";

import { useEffect, useState } from "react";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

export default function AdminPage() {
  const [results, setResults] = useState({ optionA: 0, optionB: 0 });
  const [voters, setVoters] = useState<{ name: string; surname: string; vote: string }[]>([]);

  const fetchResults = async () => {
    const res = await fetch("/api/vote");
    const data = await res.json();
    setResults(data.results);
    setVoters(data.voters);
  };

  useEffect(() => {
    fetchResults();
    const interval = setInterval(fetchResults, 5000); // auto refresh svakih 5s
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

  const handleReset = async () => {
    if (confirm("Da li stvarno želiš da resetuješ glasanje?")) {
      await fetch("/api/reset", { method: "POST" });
      fetchResults(); // osveži odmah
    }
  };

  return (
    <div style={{ padding: "2rem", fontFamily: "Arial, sans-serif" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "2rem" }}>
        <h1>Admin Panel - Glasanje</h1>
        <button
          onClick={handleReset}
          style={{
            marginLeft: "1rem",
            padding: "0.5rem 1rem",
            cursor: "pointer",
            backgroundColor: "#FF4D4F",
            color: "#fff",
            border: "none",
            borderRadius: "0.3rem",
          }}
        >
          Resetuj glasanje
        </button>
      </div>

      <div style={{ maxWidth: "500px", margin: "0 auto" }}>
        <Pie data={pieData} />
      </div>

      <h2 style={{ marginTop: "3rem" }}>Lista glasova:</h2>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          marginTop: "1rem",
          textAlign: "left",
        }}
      >
        <thead>
          <tr>
            <th style={{ border: "1px solid #ccc", padding: "0.5rem" }}>Ime</th>
            <th style={{ border: "1px solid #ccc", padding: "0.5rem" }}>Prezime</th>
            <th style={{ border: "1px solid #ccc", padding: "0.5rem" }}>Glas</th>
          </tr>
        </thead>
        <tbody>
          {voters.map((v, index) => (
            <tr key={index}>
              <td style={{ border: "1px solid #ccc", padding: "0.5rem" }}>{v.name}</td>
              <td style={{ border: "1px solid #ccc", padding: "0.5rem" }}>{v.surname}</td>
              <td style={{ border: "1px solid #ccc", padding: "0.5rem" }}>
                {v.vote === "optionA" ? "Decak" : "Devojcica"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
