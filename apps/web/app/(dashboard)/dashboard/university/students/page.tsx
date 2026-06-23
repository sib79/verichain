"use client";

import Link from "next/link";
import { ArrowLeft, Users } from "lucide-react";

interface Student {
  id: string;
  name: string;
  major: string;
  degree: string;
  status: "ACTIVE" | "REVOKED";
}

export default function StudentsPage() {
  const students: Student[] = [
    { id: "ST-092", name: "Aanya Patel", major: "Computer Science", degree: "B.S. in Computer Science", status: "ACTIVE" },
    { id: "ST-088", name: "John Doe", major: "History", degree: "B.A. in History", status: "REVOKED" },
    { id: "ST-081", name: "Li Wei", major: "Physics", degree: "Ph.D. in Physics", status: "ACTIVE" }
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/dashboard/university" className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors cyber-console-text">
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO REGISTRAR OVERVIEW</span>
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-wide">STUDENTS REGISTRY</h1>
        <p className="text-xs text-gray-400 cyber-console-text">ENROLLED STUDENT DEGREE LOGS AND STATUS CODES</p>
      </div>

      <div className="cyber-panel p-5 flex flex-col gap-4">
        <h2 className="font-semibold text-sm border-b border-cyber-border pb-3 flex items-center gap-2">
          <Users className="w-5 h-5 text-cyber-indigo" />
          <span>ISSUED CANDIDATES REGISTER</span>
        </h2>

        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-cyber-border text-gray-400 font-semibold">
                <th className="py-2.5">STUDENT ID</th>
                <th className="py-2.5">NAME</th>
                <th className="py-2.5">MAJOR FIELD</th>
                <th className="py-2.5">DEGREE CERT</th>
                <th className="py-2.5 text-right">STATUS</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id} className="border-b border-cyber-border hover:bg-white/5 transition-colors">
                  <td className="py-3.5 font-mono text-cyber-indigo">{s.id}</td>
                  <td className="py-3.5 text-gray-200 font-semibold">{s.name}</td>
                  <td className="py-3.5 text-gray-400">{s.major}</td>
                  <td className="py-3.5 text-gray-400">{s.degree}</td>
                  <td className="py-3.5 text-right">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                      s.status === "ACTIVE"
                        ? "bg-cyber-emerald/10 text-cyber-emerald border-cyber-emerald/30"
                        : "bg-cyber-crimson/10 text-cyber-crimson border-cyber-crimson/30"
                    }`}>
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
