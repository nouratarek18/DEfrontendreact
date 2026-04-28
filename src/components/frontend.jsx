import React, { useState } from "react";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import axios from "axios";

export default function AutoMLFrontend() {
  const [file, setFile] = useState(null);
  const [data, setData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [task, setTask] = useState("");
  const [target, setTarget] = useState("");

 //file upload
  const handleFileUpload = (e) => {
    const uploadedFile = e.target.files[0];
    setFile(uploadedFile);

    if (uploadedFile.name.endsWith(".csv")) {
      Papa.parse(uploadedFile, {
        header: true,
        complete: (result) => {
          setData(result.data.slice(0, 5)); //5 rows
          setColumns(Object.keys(result.data[0]));
        },
      });
    } else if (uploadedFile.name.endsWith(".xlsx")) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const workbook = XLSX.read(evt.target.result, { type: "binary" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(sheet);

        setData(jsonData.slice(0, 5));
        setColumns(Object.keys(jsonData[0]));
      };
      reader.readAsBinaryString(uploadedFile);
    }
  };

  // Send Data to Backend
  const handleSubmit = async () => {
    if (!file || !task) {
      alert("Please upload file and select task");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("task", task);
    formData.append("target", target);

    try {
      const res = await axios.post("http://127.0.0.1:8000/train", formData);
      console.log(res.data);
      alert("Model training started!");
    } catch (err) {
      console.error(err);
      alert("Error connecting to backend");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Our DE Project</h2>

      {/* A. FILE UPLOAD */}
      <div>
        <h3>1. Upload Dataset Please</h3>
        <input type="file" accept=".csv,.xlsx" onChange={handleFileUpload} />
      </div>

      {/* DATA PREVIEW */}
      {data.length > 0 && (
        <div>
          <h3>Data Preview</h3>
          <table border="1">
            <thead>
              <tr>
                {columns.map((col, i) => (
                  <th key={i}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i}>
                  {columns.map((col, j) => (
                    <td key={j}>{row[col]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* B. TASK SELECTION */}
      {columns.length > 0 && (
        <div>
          <h3>2. Select Task</h3>

          <select value={task} onChange={(e) => setTask(e.target.value)}>
            <option value="">-- Select Task --</option>
            <option value="classification">Classification</option>
            <option value="regression">Regression</option>
            <option value="clustering">Clustering</option>
          </select>

          {/* Target Column */}
          {(task === "classification" || task === "regression") && (
            <div>
              <h4>Select Target Column</h4>
              <select value={target} onChange={(e) => setTarget(e.target.value)}>
                <option value="">-- Select Target --</option>
                {columns.map((col, i) => (
                  <option key={i} value={col}>
                    {col}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {/* SUBMIT */}
      <button onClick={handleSubmit} style={{ marginTop: "20px" }}>
        Start Training
      </button>
    </div>
  );
}