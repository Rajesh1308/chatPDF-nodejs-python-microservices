"use client";

import React from "react";
import { Upload } from "lucide-react";
const FileUpload: React.FC = () => {
  const handleFileUpload = () => {
    const el = document.createElement("input");
    el.setAttribute("type", "file");
    el.setAttribute("accept", "application/pdf");
    el.setAttribute("multiple", "true");
    el.addEventListener("change", async (e) => {
      if (el.files && el.files.length > 0) {
        console.log(el.files);
        const file = el.files.item(0);
        if (file) {
          const formData = new FormData();
          formData.append("file", file);
          const response = await fetch("http://localhost:8000/pdf", {
            method: "POST",
            body: formData,
          });
          console.log(response);
          console.log("File uploaded successfully");
        }
      }
    });
    el.click();
  };
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div
        onClick={() => {
          handleFileUpload();
        }}
        className="bg-white flex items-center justify-center flex-col text-black px-8 py-4 border rounded-lg cursor-pointer"
      >
        <h3 className="pb-3">Upload PDF files</h3>
        <Upload />
      </div>
    </div>
  );
};

export default FileUpload;
