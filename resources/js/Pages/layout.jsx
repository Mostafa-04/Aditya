import React from "react";
import Sidebar from "./Admin/sidbar";


export default function AdminLayout({ children }) {
  return (
    <div className="flex min-h-screen scroll-smooth bg-aditya-light">
      <Sidebar />
      <main className="flex-1 p-6">
        {children}
      </main>
    </div>
  );
}
