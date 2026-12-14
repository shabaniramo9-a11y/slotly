import React from "react";
import ReactDOM from "react-dom/client";
import { supabase } from "./supabase";
  CalendarDays,
  Users,
  Scissors,
  LayoutDashboard,
  Settings,
  Clock,
  Plus,
  Menu,
  TrendingUp,
} from "lucide-react";
import "./style.css";

function App() {
  return (
    <div className="app">
      <aside className="sidebar">
        <h1 className="logo">SLOTLY<span>.</span></h1>

        <p className="menu-label">MENU</p>

        <nav>
          <a className="active"><LayoutDashboard size={18} /> Dashboard</a>
          <a><CalendarDays size={18} /> Appointments</a>
          <a><Users size={18} /> Customers</a>
          <a><Scissors size={18} /> Services</a>
          <a><Settings size={18} /> Settings</a>
        </nav>

        <div className="sidebar-bottom">
          <div className="avatar">A</div>
          <div>
            <strong>My Barbershop</strong>
            <small>Owner account</small>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="mobile-menu"><Menu /></button>
          <span>Workspace / Dashboard</span>
          <div className="profile">A</div>
        </header>

        <section className="content">
          <div className="welcome">
            <div>
              <p className="eyebrow">YOUR BUSINESS AT A GLANCE</p>
              <h2>Welcome back.</h2>
              <p>Here's what's happening in your barbershop today.</p>
            </div>
            <button className="primary"><Plus size={17} /> New appointment</button>
          </div>

          <div className="stats">
            <div className="stat-card">
              <span>Today's appointments</span>
              <strong>08</strong>
              <small><CalendarDays size={14} /> Your daily schedule</small>
            </div>
            <div className="stat-card">
              <span>Total customers</span>
              <strong>124</strong>
              <small><Users size={14} /> Customer database</small>
            </div>
            <div className="stat-card">
              <span>Services offered</span>
              <strong>06</strong>
              <small><Scissors size={14} /> Active services</small>
            </div>
            <div className="stat-card">
              <span>Business growth</span>
              <strong>+12%</strong>
              <small><TrendingUp size={14} /> Sample statistic</small>
            </div>
          </div>

          <section className="appointments">
            <div className="section-heading">
              <div>
                <h3>Today's schedule</h3>
                <p>Your upcoming appointments</p>
              </div>
              <button className="secondary">View calendar</button>
            </div>

            <div className="empty-state">
              <div className="empty-icon"><Clock size={25} /></div>
              <h3>Your schedule starts here</h3>
              <p>Appointments will appear here once your booking system is connected.</p>
              <button className="primary"><Plus size={16} /> Add appointment</button>
            </div>
          </section>

          <footer>© 2026 SLOTLY · Barber business management</footer>
        </section>
      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
