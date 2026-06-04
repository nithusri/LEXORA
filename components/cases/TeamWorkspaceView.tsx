"use client";

import { Users, Shield, UserPlus, Share2, MoreVertical, MessageSquare, Briefcase, ChevronRight } from "lucide-react";

const TEAM_MEMBERS = [
  { name: "Meera Gupta", role: "Senior Partner", access: "Owner", initials: "MG", color: "bg-purple-100 text-purple-700" },
  { name: "Rahul Singh", role: "Associate", access: "Editor", initials: "RS", color: "bg-blue-100 text-blue-700" },
  { name: "Priya Sharma", role: "Junior Lawyer", access: "Editor", initials: "PS", color: "bg-pink-100 text-pink-700" },
  { name: "Client (Confidential)", role: "Client", access: "Viewer", initials: "C", color: "bg-gray-100 text-gray-600" },
];

export function TeamWorkspaceView() {
  return (
    <div className="flex-1 bg-gray-50 flex flex-col h-full overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-8 py-6">
        <div className="flex items-center gap-3 mb-2">
           <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 border border-indigo-100">
              <Users className="h-5 w-5" />
           </div>
           <div>
              <h1 className="text-xl font-bold text-gray-900">Firm Workspace</h1>
              <p className="text-sm text-gray-500">Manage your team, clients, and case access.</p>
           </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Active Collaboration Case */}
          <section>
             <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Current Case Access</h2>
                <div className="flex gap-2">
                   <button className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 flex items-center gap-1.5 shadow-sm">
                      <Share2 className="h-3.5 w-3.5" /> Share Case
                   </button>
                   <button className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 flex items-center gap-1.5 shadow-sm">
                      <UserPlus className="h-3.5 w-3.5" /> Invite Member
                   </button>
                </div>
             </div>

             <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                   <div className="flex items-center gap-3">
                      <Briefcase className="h-5 w-5 text-gray-400" />
                      <div>
                         <p className="text-sm font-bold text-gray-900">{/* Case name populated from context */}Active Case — Bail Matter</p>
                         <p className="text-xs text-gray-500">Last updated by Rahul Singh, 2 hours ago</p>
                      </div>
                   </div>
                </div>
                
                <div className="divide-y divide-gray-100">
                   {TEAM_MEMBERS.map((member, idx) => (
                      <div key={idx} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                         <div className="flex items-center gap-4">
                            <div className={`h-10 w-10 rounded-full flex items-center justify-center text-sm font-bold shadow-sm ${member.color}`}>
                               {member.initials}
                            </div>
                            <div>
                               <p className="text-sm font-bold text-gray-900">{member.name}</p>
                               <p className="text-xs text-gray-500">{member.role}</p>
                            </div>
                         </div>
                         <div className="flex items-center gap-6">
                            <div className="flex items-center gap-1.5">
                               <Shield className="h-3.5 w-3.5 text-gray-400" />
                               <span className="text-sm font-medium text-gray-700">{member.access}</span>
                            </div>
                            <button className="text-gray-400 hover:text-gray-600">
                               <MoreVertical className="h-5 w-5" />
                            </button>
                         </div>
                      </div>
                   ))}
                </div>
             </div>
          </section>

          {/* Team Activity */}
          <section>
             <h2 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-4">Recent Activity</h2>
             <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-6">
                <div className="flex gap-4">
                   <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold shrink-0 mt-1">RS</div>
                   <div>
                      <p className="text-sm text-gray-900"><span className="font-bold">Rahul Singh</span> updated the <span className="font-semibold text-blue-600">Bail Application Draft</span>.</p>
                      <p className="text-xs text-gray-500 mt-0.5">2 hours ago</p>
                   </div>
                </div>
                <div className="flex gap-4">
                   <div className="h-8 w-8 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center shrink-0 mt-1">
                      <MessageSquare className="h-4 w-4" />
                   </div>
                   <div>
                      <p className="text-sm text-gray-900"><span className="font-bold">Meera Gupta</span> left a comment on <span className="font-semibold text-blue-600">FIR Document</span>.</p>
                      <div className="mt-2 p-3 bg-gray-50 rounded-lg border border-gray-100 text-sm text-gray-700 italic">
                         "Please ensure we mention the Supreme Court's ruling on Section 37."
                      </div>
                      <p className="text-xs text-gray-500 mt-1.5">Yesterday at 4:30 PM</p>
                   </div>
                </div>
             </div>
          </section>
          
        </div>
      </div>
    </div>
  );
}
