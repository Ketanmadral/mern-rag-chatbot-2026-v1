import React from "react";

export default function Toast({ toast }) {
  return (
    <div
      className={`toast${toast.visible ? " show" : ""}${toast.isError ? " error" : ""}`}
      role="status"
    >
      {toast.message}
    </div>
  );
}
