import React from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, Shield, CalendarCheck, Building } from "lucide-react";

const landingCards = [
  {
    title: "Student Portal",
    description: "Book appointments, submit complaints, and chat with the dean.",
    path: "/student/login",
    accent: "text-indigo-300",
    icon: GraduationCap,
  },
  {
    title: "Admin Portal",
    description: "Manage appointments, complaints, suggestions, and campus alerts.",
    path: "/admin/login",
    accent: "text-green-300",
    icon: Shield,
  },
  {
    title: "Visitor Portal",
    description: "Request visitor access and manage campus bookings.",
    path: "/visitor/login",
    accent: "text-yellow-300",
    icon: CalendarCheck,
  },
  {
    title: "Hostel Portal",
    description: "Report accommodation issues and connect with hostel support.",
    path: "/hostel/login",
    accent: "text-pink-300",
    icon: Building,
  },
];

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-6xl px-6 py-12 sm:px-8 lg:px-12">
        <div className="text-center mb-12">
          <p className="mb-4 text-sm uppercase tracking-[0.3em] text-indigo-300">
            Dean of Students Portal
          </p>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
            Your one way portal to access the Dean Of Students office
          </h1>
          <p className="mt-5 text-base sm:text-xl text-slate-300 max-w-3xl mx-auto leading-8">
            Unified access for students, admins, hostels, and visitors.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {landingCards.map((card) => (
            <article
              key={card.title}
              className="group rounded-3xl border border-slate-800 bg-gray-900 p-8 shadow-xl shadow-black/20 transition hover:-translate-y-1 hover:border-indigo-500 hover:bg-slate-900"
            >
              <div className="flex items-center gap-4 mb-6">
                <span className={`inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-slate-800 text-2xl ${card.accent}`}>
                  <card.icon className="h-7 w-7" />
                </span>
                <h2 className="text-xl font-semibold text-white">{card.title}</h2>
              </div>
              <p className="text-slate-400 leading-relaxed mb-8">{card.description}</p>
              <button
                type="button"
                onClick={() => navigate(card.path)}
                className="inline-flex items-center justify-center rounded-full bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              >
                Enter {card.title}
              </button>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Landing;
