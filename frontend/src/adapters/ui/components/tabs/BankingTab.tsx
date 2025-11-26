import React, { useState, useEffect } from "react";
import { apiClient } from "../../../infrastructure/ApiClient";

export default function BankingTab() {
  const [shipId, setShipId] = useState("ship1");
  const [year, setYear] = useState(2025);
  const [bankRecord, setBankRecord] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [cbBefore, setCbBefore] = useState(0);
  const [applied, setApplied] = useState(0);
  const [cbAfter, setCbAfter] = useState(0);

  useEffect(() => {
    loadBankingData();
  }, [shipId, year]);

  const loadBankingData = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getBankingRecords(shipId, year);
      setBankRecord(data);

      // Fetch current CB
      const cb = await apiClient.getComplianceBalance(shipId, year);
      setCbBefore(cb.cb);
      setCbAfter(cb.cb);
    } catch (error) {
      console.error("Error loading banking data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBankSurplus = async () => {
    if (cbBefore <= 0) {
      alert("Only positive CB can be banked");
      return;
    }
    try {
      await apiClient.bankSurplus(shipId, year, cbBefore);
      setApplied(0);
      setCbAfter(cbBefore);
      await loadBankingData();
    } catch (error) {
      console.error("Error banking surplus:", error);
      alert("Failed to bank surplus");
    }
  };

  const handleApplyBanked = async () => {
    if (!bankRecord || bankRecord.bankedAmount <= 0) {
      alert("No banked balance available");
      return;
    }
    try {
      const result = await apiClient.applyBanked(
        shipId,
        year,
        Math.abs(cbBefore)
      );
      setApplied(result.applied);
      setCbAfter(cbBefore + result.applied);
      await loadBankingData();
    } catch (error) {
      console.error("Error applying banked balance:", error);
      alert("Failed to apply banked balance");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-4">Banking (Article 20)</h2>

        {/* Ship Selection */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ship ID
            </label>
            <input
              type="text"
              value={shipId}
              onChange={(e) => setShipId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Year
            </label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading...</div>
        ) : (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border-l-4 border-blue-500">
                <p className="text-gray-600 text-sm font-medium">
                  CB Before Banking
                </p>
                <p
                  className={`text-3xl font-bold mt-2 ${cbBefore >= 0 ? "text-green-600" : "text-red-600"}`}
                >
                  {cbBefore.toFixed(0)}
                </p>
                <p className="text-xs text-gray-500 mt-2">gCO₂eq</p>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6 border-l-4 border-purple-500">
                <p className="text-gray-600 text-sm font-medium">
                  Applied Amount
                </p>
                <p className="text-3xl font-bold mt-2 text-purple-600">
                  {applied.toFixed(0)}
                </p>
                <p className="text-xs text-gray-500 mt-2">gCO₂eq</p>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 border-l-4 border-green-500">
                <p className="text-gray-600 text-sm font-medium">CB After</p>
                <p className="text-3xl font-bold mt-2 text-green-600">
                  {cbAfter.toFixed(0)}
                </p>
                <p className="text-xs text-gray-500 mt-2">gCO₂eq</p>
              </div>
            </div>

            {/* Banking Info */}
            <div className="bg-blue-50 rounded-lg p-4 border-l-4 border-blue-500">
              <p className="text-sm text-gray-700">
                <strong>Current Banked Balance:</strong>{" "}
                {bankRecord?.bankedAmount.toFixed(0) || 0} gCO₂eq
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <button
                onClick={handleBankSurplus}
                disabled={cbBefore <= 0}
                className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                  cbBefore <= 0
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-green-600 hover:bg-green-700 text-white"
                }`}
              >
                Bank Surplus
              </button>

              <button
                onClick={handleApplyBanked}
                disabled={!bankRecord || bankRecord.bankedAmount <= 0}
                className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                  !bankRecord || bankRecord.bankedAmount <= 0
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700 text-white"
                }`}
              >
                Apply Banked Balance
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
