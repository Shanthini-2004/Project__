import React, { useState, useEffect } from "react";
import { apiClient } from "../../../infrastructure/ApiClient";
import { Pool } from "../../../core/domain/types";

export default function PoolingTab() {
  const [pools, setPools] = useState<Pool[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [year, setYear] = useState(2025);
  const [members, setMembers] = useState<
    { shipId: string; cbBefore: number }[]
  >([
    { shipId: "ship1", cbBefore: 100000 },
    { shipId: "ship2", cbBefore: -80000 },
  ]);

  useEffect(() => {
    loadPools();
  }, []);

  const loadPools = async () => {
    try {
      setLoading(true);
      // In a real app, would fetch from API
      setPools([]);
    } catch (error) {
      console.error("Error loading pools:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePool = async () => {
    try {
      const pool = await apiClient.createPool(year, members);
      setPools([...pools, pool]);
      setShowCreateForm(false);
      setMembers([{ shipId: "", cbBefore: 0 }]);
    } catch (error) {
      console.error("Error creating pool:", error);
      alert(`Failed to create pool: ${error}`);
    }
  };

  const addMember = () => {
    setMembers([...members, { shipId: "", cbBefore: 0 }]);
  };

  const updateMember = (index: number, field: string, value: any) => {
    const updated = [...members];
    updated[index] = { ...updated[index], [field]: value };
    setMembers(updated);
  };

  const removeMember = (index: number) => {
    setMembers(members.filter((_, i) => i !== index));
  };

  const totalPoolCB = members.reduce((sum, m) => sum + m.cbBefore, 0);
  const isValidPool = totalPoolCB >= 0;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-4">Pooling (Article 21)</h2>

        {/* Create Pool Button */}
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="mb-6 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
        >
          {showCreateForm ? "✕ Cancel" : "+ Create New Pool"}
        </button>

        {/* Create Pool Form */}
        {showCreateForm && (
          <div className="bg-blue-50 rounded-lg p-6 mb-6 border-l-4 border-blue-500">
            <h3 className="text-lg font-semibold mb-4">Create Pool</h3>

            <div className="mb-4">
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

            <div className="mb-4">
              <h4 className="font-medium mb-3">Pool Members</h4>
              <div className="space-y-3">
                {members.map((member, idx) => (
                  <div key={idx} className="flex gap-3">
                    <input
                      type="text"
                      placeholder="Ship ID"
                      value={member.shipId}
                      onChange={(e) =>
                        updateMember(idx, "shipId", e.target.value)
                      }
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500"
                    />
                    <input
                      type="number"
                      placeholder="CB Before"
                      value={member.cbBefore}
                      onChange={(e) =>
                        updateMember(
                          idx,
                          "cbBefore",
                          parseFloat(e.target.value)
                        )
                      }
                      className="w-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500"
                    />
                    <button
                      onClick={() => removeMember(idx)}
                      className="px-3 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-md transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <button
                onClick={addMember}
                className="mt-3 text-blue-600 hover:text-blue-700 font-medium text-sm"
              >
                + Add Member
              </button>
            </div>

            {/* Pool Status */}
            <div
              className={`p-3 rounded mb-4 ${isValidPool ? "bg-green-100 border-l-4 border-green-500" : "bg-red-100 border-l-4 border-red-500"}`}
            >
              <p
                className={`font-medium ${isValidPool ? "text-green-800" : "text-red-800"}`}
              >
                Pool Sum: {totalPoolCB.toFixed(0)} gCO₂eq{" "}
                {isValidPool ? "✓" : "✗"}
              </p>
            </div>

            <button
              onClick={handleCreatePool}
              disabled={!isValidPool || members.some((m) => !m.shipId)}
              className={`w-full py-3 rounded-lg font-medium transition-colors ${
                isValidPool && members.every((m) => m.shipId)
                  ? "bg-green-600 hover:bg-green-700 text-white"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              Create Pool
            </button>
          </div>
        )}

        {/* Pools List */}
        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading pools...</div>
        ) : pools.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg text-gray-500">
            No pools created yet
          </div>
        ) : (
          <div className="space-y-4">
            {pools.map((pool) => (
              <div
                key={pool.poolId}
                className="bg-gray-50 rounded-lg p-6 border-l-4 border-indigo-500"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-bold text-lg">Pool {pool.poolId}</h4>
                    <p className="text-sm text-gray-600">Year: {pool.year}</p>
                  </div>
                  <div
                    className={`px-4 py-2 rounded-lg ${pool.isValid ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
                  >
                    <p className="font-semibold text-center">
                      {pool.totalCB.toFixed(0)}
                    </p>
                    <p className="text-xs text-center">gCO₂eq</p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-200">
                      <tr>
                        <th className="px-3 py-2 text-left">Ship ID</th>
                        <th className="px-3 py-2 text-right">CB Before</th>
                        <th className="px-3 py-2 text-right">CB After</th>
                        <th className="px-3 py-2 text-right">Allocation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pool.members.map((member) => (
                        <tr
                          key={member.shipId}
                          className="border-b border-gray-300"
                        >
                          <td className="px-3 py-2">{member.shipId}</td>
                          <td
                            className={`px-3 py-2 text-right ${member.cbBefore >= 0 ? "text-green-600" : "text-red-600"}`}
                          >
                            {member.cbBefore.toFixed(0)}
                          </td>
                          <td
                            className={`px-3 py-2 text-right font-semibold ${member.cbAfter >= 0 ? "text-green-600" : "text-red-600"}`}
                          >
                            {member.cbAfter.toFixed(0)}
                          </td>
                          <td className="px-3 py-2 text-right">
                            {member.allocation.toFixed(0)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
