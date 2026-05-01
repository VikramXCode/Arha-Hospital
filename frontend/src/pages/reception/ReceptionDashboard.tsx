import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, TrendingUp, Clock, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

type PendingToken = {
  id: string;
  patientName: string;
  symptoms?: string[];
  requestedTime: string;
};

type RecentActivity = {
  id: string;
  patientName: string;
  action: string;
  tokenNumber?: string;
  time: string;
};

type Summary = {
  totalTokens: number;
  waiting: number;
  inProgress: number;
  completed: number;
  averageWaitTime?: string;
};

const API = (path: string) => {
  const base = import.meta.env.VITE_API_URL || "/api";
  return `${base}${path}`;
};

export default function ReceptionDashboard() {
  const nav = useNavigate();
  const [summary, setSummary] = useState<Summary>({ totalTokens: 0, waiting: 0, inProgress: 0, completed: 0 });
  const [pendingTokens, setPendingTokens] = useState<PendingToken[]>([]);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [summaryRes, tokensRes] = await Promise.all([
        fetch(API("/reception/summary")).then((r) => r.json()),
        fetch(API("/reception/tokens")).then((r) => r.json()),
      ]);

      setSummary(summaryRes);
      setPendingTokens(tokensRes.slice(0, 3));

      // Mock recent activity for now
      setRecentActivity([
        { id: "1", patientName: "Michael Chang", action: "Checked in", tokenNumber: "#42", time: "10:42 AM" },
        { id: "2", patientName: "Olivia Reyes", action: "Completed", tokenNumber: "#12", time: "10:28 AM" },
        { id: "3", patientName: "David Kim", action: "Checked in", tokenNumber: "#41", time: "10:15 AM" },
        { id: "4", patientName: "Emma Wilson", action: "New Registration", time: "09:55 AM" },
        { id: "5", patientName: "Robert Taylor", action: "Completed", tokenNumber: "#05", time: "09:30 AM" },
      ]);
    } catch (err) {
      console.error("Failed to fetch reception data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const id = setInterval(fetchData, 15000);
    return () => clearInterval(id);
  }, []);

  const handleApprove = async (tokenId: string) => {
    try {
      await fetch(API(`/reception/tokens/${tokenId}/approve`), { method: "POST" });
      fetchData();
    } catch (err) {
      console.error("Failed to approve token", err);
    }
  };

  const handleDecline = async (tokenId: string) => {
    try {
      await fetch(API(`/reception/tokens/${tokenId}/decline`), { method: "POST" });
      fetchData();
    } catch (err) {
      console.error("Failed to decline token", err);
    }
  };

  const today = new Date();
  const dayName = today.toLocaleDateString("en-US", { weekday: "long" });
  const monthDay = today.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const shift = "Morning";

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reception Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Today is {dayName}, {monthDay} • Shift: {shift}</p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => nav("/reception/patients")}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Walk-in Patient
          </Button>
          <Button
            onClick={() => nav("/reception/requests")}
            className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Token
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total Tokens */}
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Tokens</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{summary.totalTokens}</p>
              <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                +12% today
              </p>
            </div>
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <span className="text-blue-600">📊</span>
            </div>
          </div>
        </div>

        {/* Waiting */}
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Waiting</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{summary.waiting}</p>
              <p className="text-xs text-red-600 mt-2">Avg. wait: 18m</p>
            </div>
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <span className="text-red-600">⏱️</span>
            </div>
          </div>
        </div>

        {/* In Progress */}
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">In Progress</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{summary.inProgress}</p>
              <p className="text-xs text-purple-600 mt-2">Across 4 Depts</p>
            </div>
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Loader2 className="w-5 h-5 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Completed */}
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completed</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{summary.completed}</p>
              <p className="text-xs text-gray-500 mt-2">Since 8:00 AM</p>
            </div>
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Online Tokens */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              Pending Online Tokens
              {pendingTokens.length > 0 && (
                <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                  {pendingTokens.length}
                </span>
              )}
            </h2>
            <Button variant="link" className="text-blue-600" onClick={() => nav("/reception/requests")}>
              View All
            </Button>
          </div>

          <div className="divide-y">
            {pendingTokens.length > 0 ? (
              pendingTokens.map((token) => (
                <div key={token.id} className="p-6 hover:bg-gray-50 transition">
                  <div className="flex items-start gap-4">
                    {/* Avatar */}
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 text-white flex items-center justify-center font-semibold flex-shrink-0">
                      {token.patientName
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>

                    {/* Patient Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900">{token.patientName}</h3>
                      {token.symptoms && token.symptoms.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {token.symptoms.map((symptom) => (
                            <span key={symptom} className="inline-flex items-center gap-1 text-xs bg-red-50 text-red-700 px-2 py-1 rounded">
                              <AlertCircle className="w-3 h-3" />
                              {symptom}
                            </span>
                          ))}
                        </div>
                      )}
                      <p className="text-xs text-gray-500 mt-2">• Requested {token.requestedTime}</p>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 flex-shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDecline(token.id)}
                        className="text-gray-600 hover:text-gray-900"
                      >
                        Decline
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleApprove(token.id)}
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        Approve
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-gray-500">No pending tokens</div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
          </div>

          <div className="divide-y">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="p-4 hover:bg-gray-50 transition">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-600 mt-2 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {activity.patientName}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      {activity.action} {activity.tokenNumber && <span className="font-semibold">{activity.tokenNumber}</span>}
                    </p>
                  </div>
                  <p className="text-xs text-gray-500 flex-shrink-0">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-gray-200">
            <Button
              variant="link"
              className="text-blue-600 w-full"
              onClick={() => nav("/reception/queue")}
            >
              View History Hub
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
