import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Import fonts
const link = document.createElement("link");
link.rel = "stylesheet";
link.href = "https://fonts.googleapis.com/css2?family=Quicksand:wght@400;500;600;700&family=Open+Sans:wght@400;600&display=swap";
document.head.appendChild(link);

// Add Material Icons
const iconsLink = document.createElement("link");
iconsLink.rel = "stylesheet";
iconsLink.href = "https://fonts.googleapis.com/icon?family=Material+Icons";
document.head.appendChild(iconsLink);

// Add title
const title = document.createElement("title");
title.textContent = "CertiStore & AutoResume";
document.head.appendChild(title);

createRoot(document.getElementById("root")!).render(<App />);
