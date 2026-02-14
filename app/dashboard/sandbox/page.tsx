"use client";

import { useState, useEffect } from "react";
import { apiClient, SandboxProfile, SandboxSummary } from "@/lib/api";
import { Upload, Trash2, DollarSign, TrendingDown, TrendingUp, Plus, RefreshCw, ChevronDown, ChevronUp } from "lucide-react";

export default function SandboxPage() {
  const [profiles, setProfiles] = useState<SandboxProfile[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<SandboxProfile | null>(null);
  const [summary, setSummary] = useState<SandboxSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [newProfileName, setNewProfileName] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState(false);

  useEffect(() => {
    loadProfiles();
  }, []);

  useEffect(() => {
    if (selectedProfile) {
      loadProfileData();
    }
  }, [selectedProfile]);

  const loadProfiles = async () => {
    try {
      const data = await apiClient.getSandboxProfiles();
      setProfiles(data.profiles || []);
    } catch (err) {
      console.error("Failed to load profiles:", err);
    }
  };

  const loadProfileData = async () => {
    if (!selectedProfile) return;
    setLoading(true);
    try {
      const summaryData = await apiClient.getSandboxSummary(selectedProfile.profile_id);
      setSummary(summaryData);
    } catch (err) {
      console.error("Failed to load profile data:", err);
    } finally {
      setLoading(false);
    }
  };

  const createProfile = async () => {
    if (!newProfileName.trim()) return;
    try {
      const profile = await apiClient.createSandboxProfile(newProfileName);
      setNewProfileName("");
      setShowCreateForm(false);
      await loadProfiles();
      setSelectedProfile(profile);
    } catch (err) {
      console.error("Failed to create profile:", err);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedProfile) return;

    setLoading(true);
    try {
      await apiClient.uploadSandboxCSV(selectedProfile.profile_id, file);
      await loadProfileData();
      const updatedProfile = await apiClient.getSandboxProfile(selectedProfile.profile_id);
      setSelectedProfile(updatedProfile);
    } catch (err) {
      console.error("Failed to upload file:", err);
      alert("Upload failed. Make sure your CSV has Date, Description, and Amount columns.");
    } finally {
      setLoading(false);
      e.target.value = "";
    }
  };

  const deleteProfile = async (profileId: string) => {
    if (!confirm("Delete this profile and all its data?")) return;
    try {
      await apiClient.deleteSandboxProfile(profileId);
      await loadProfiles();
      if (selectedProfile?.profile_id === profileId) {
        setSelectedProfile(null);
        setSummary(null);
      }
    } catch (err) {
      console.error("Failed to delete profile:", err);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Math.abs(amount));
  };

  const getCategoryColor = (category: string) => {
    if (!category) return "text-gray-600 bg-gray-50";
    if (category.startsWith("Income")) return "text-green-600 bg-green-50";
    if (category.includes("COGS")) return "text-orange-600 bg-orange-50";
    if (category.includes("Payroll")) return "text-purple-600 bg-purple-50";
    if (category.includes("Rent")) return "text-blue-600 bg-blue-50";
    if (category.includes("Marketing")) return "text-pink-600 bg-pink-50";
    return "text-gray-600 bg-gray-50";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Sandbox Mode</h1>
            <p className="text-slate-600 mt-1">
              Test FinPipe with synthetic QuickBooks data - no real connection needed
            </p>
          </div>
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Profile
          </button>
        </div>

        {showCreateForm && (
          <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
            <h3 className="text-lg font-semibold mb-4">Create New Profile</h3>
            <div className="flex gap-3">
              <input
                type="text"
                value={newProfileName}
                onChange={(e) => setNewProfileName(e.target.value)}
                placeholder="Profile name (e.g., 'Test Company')"
                className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onKeyPress={(e) => e.key === "Enter" && createProfile()}
              />
              <button
                onClick={createProfile}
                disabled={!newProfileName.trim()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
              >
                Create
              </button>
              <button
                onClick={() => {
                  setShowCreateForm(false);
                  setNewProfileName("");
                }}
                className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 bg-white rounded-xl shadow-sm p-6 border border-slate-200 h-fit">
            <h3 className="text-lg font-semibold mb-4">Profiles</h3>
            <div className="space-y-2">
              {profiles.length === 0 ? (
                <p className="text-slate-500 text-sm text-center py-8">
                  No profiles yet.
                  <br />
                  Create one to get started!
                </p>
              ) : (
                profiles.map((profile) => (
                  <div
                    key={profile.profile_id}
                    className={`p-3 rounded-lg border-2 transition-all cursor-pointer group ${
                      selectedProfile?.profile_id === profile.profile_id
                        ? "border-blue-500 bg-blue-50"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                    onClick={() => setSelectedProfile(profile)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-900 truncate">
                          {profile.profile_name}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {profile.transaction_count.toLocaleString()} transactions
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteProfile(profile.profile_id);
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-100 rounded"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="lg:col-span-3 space-y-6">
            {!selectedProfile ? (
              <div className="bg-white rounded-xl shadow-sm p-12 border border-slate-200 text-center">
                <p className="text-slate-500 text-lg">
                  Select a profile or create a new one to get started
                </p>
              </div>
            ) : (
              <>
                <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">
                      {selectedProfile.profile_name}
                    </h3>
                    <button
                      onClick={loadProfileData}
                      disabled={loading}
                      className="flex items-center gap-2 px-3 py-1.5 text-sm bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50"
                    >
                      <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                      Refresh
                    </button>
                  </div>

                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-8 h-8 text-slate-400 mb-2" />
                      <p className="text-sm text-slate-600">
                        <span className="font-semibold">Click to upload</span> bank CSV
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Must have: Date, Description, Amount columns
                      </p>
                    </div>
                    <input
                      type="file"
                      className="hidden"
                      accept=".csv"
                      onChange={handleFileUpload}
                      disabled={loading}
                    />
                  </label>
                </div>

                {summary && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-sm p-6 text-white">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-green-100 text-sm font-medium">Total Income</p>
                          <TrendingUp className="w-5 h-5 text-green-200" />
                        </div>
                        <p className="text-3xl font-bold">{formatCurrency(summary.total_income)}</p>
                        <p className="text-xs text-green-100 mt-2">
                          {summary.total_transactions.toLocaleString()} transactions
                        </p>
                      </div>

                      <div className="bg-gradient-to-br from-red-500 to-rose-600 rounded-xl shadow-sm p-6 text-white">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-red-100 text-sm font-medium">Total Expenses</p>
                          <TrendingDown className="w-5 h-5 text-red-200" />
                        </div>
                        <p className="text-3xl font-bold">{formatCurrency(summary.total_expenses)}</p>
                        <p className="text-xs text-red-100 mt-2">
                          {summary.matched_count.toLocaleString()} matched
                        </p>
                      </div>

                      <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-sm p-6 text-white">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-blue-100 text-sm font-medium">Net Amount</p>
                          <DollarSign className="w-5 h-5 text-blue-200" />
                        </div>
                        <p className="text-3xl font-bold">{formatCurrency(summary.net_amount)}</p>
                        <p className="text-xs text-blue-100 mt-2">
                          Profit margin: {((summary.net_amount / summary.total_income) * 100).toFixed(1)}%
                        </p>
                      </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold">Category Breakdown</h3>
                        <button
                          onClick={() => setExpandedCategories(!expandedCategories)}
                          className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
                        >
                          {expandedCategories ? (
                            <>
                              <ChevronUp className="w-4 h-4" />
                              Collapse
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-4 h-4" />
                              Expand All
                            </>
                          )}
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {summary.by_category && Object.entries(summary.by_category)
                          .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
                          .slice(0, expandedCategories ? undefined : 8)
                          .map(([category, amount]) => (
                            <div
                              key={category}
                              className={`p-4 rounded-lg ${getCategoryColor(category)}`}
                            >
                              <p className="text-sm font-medium mb-1">
                                {category?.split(":")[1] || category || "Unknown"}
                              </p>
                              <p className="text-2xl font-bold">
                                {formatCurrency(amount)}
                              </p>
                              <p className="text-xs mt-1 opacity-75">
                                {((Math.abs(amount) / summary.total_income) * 100).toFixed(1)}% of revenue
                              </p>
                            </div>
                          ))}
                      </div>
                      
                      {!expandedCategories && summary.by_category && Object.keys(summary.by_category).length > 8 && (
                        <p className="text-center text-sm text-slate-500 mt-4">
                          +{Object.keys(summary.by_category).length - 8} more categories
                        </p>
                      )}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
