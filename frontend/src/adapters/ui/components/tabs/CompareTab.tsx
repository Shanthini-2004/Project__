import React, { useState, useEffect } from "react";
import { apiClient } from "../../../infrastructure/ApiClient";
import { ComparisonResult } from "../../../core/domain/types";

export default function CompareTab() {
  const [comparisons, setComparisons] = useState<ComparisonResult[]>([]);
  const [baseline, setBaseline] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadComparison();
  }, []);

  const loadComparison = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getComparison();
      setBaseline(data.baseline);
      setComparisons(data.comparisons);
    } catch (error) {
      console.error("Error loading comparison:", error);
    } finally {
      setLoading(false);
    }
  };

  const TARGET_INTENSITY = 89.3368;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-4">Route Comparison Analysis</h2>

        {loading ? (
          <div className="text-center py-8 text-gray-500">
            Loading comparison data...
          </div>
        ) : (
          <div className="space-y-6">
            {/* Target Indicator */}
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4">
              <p className="text-sm text-gray-600">
                <strong>Target GHG Intensity (2025):</strong>{" "}
                {TARGET_INTENSITY.toFixed(4)} gCO₂e/MJ
              </p>
              {baseline && (
                <p className="text-sm text-gray-600 mt-2">
                  <strong>Baseline Intensity:</strong>{" "}
                  {baseline.ghgIntensity.toFixed(2)} gCO₂e/MJ
                </p>
              )}
            </div>

            {/* Comparison Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b-2 border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold">
                      Route ID
                    </th>
                    <th className="px-4 py-3 text-right font-semibold">
                      Baseline (gCO₂e/MJ)
                    </th>
                    <th className="px-4 py-3 text-right font-semibold">
                      Comparison (gCO₂e/MJ)
                    </th>
                    <th className="px-4 py-3 text-right font-semibold">
                      % Difference
                    </th>
                    <th className="px-4 py-3 text-center font-semibold">
                      Target Compliant
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparisons.map((comp) => (
                    <tr
                      key={comp.routeId}
                      className="border-b border-gray-200 hover:bg-gray-50"
                    >
                      <td className="px-4 py-3 font-medium">{comp.routeId}</td>
                      <td className="px-4 py-3 text-right">
                        {comp.baselineGhgIntensity.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {comp.comparisonGhgIntensity.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span
                          className={
                            comp.percentDifference > 0
                              ? "text-red-600 font-medium"
                              : "text-green-600 font-medium"
                          }
                        >
                          {comp.percentDifference > 0 ? "+" : ""}
                          {comp.percentDifference.toFixed(2)}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {comp.compliant ? (
                          <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-semibold">
                            ✓ Compliant
                          </span>
                        ) : (
                          <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-semibold">
                            ✗ Non-compliant
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Chart Placeholder */}
            <div className="bg-gray-50 rounded-lg p-8 border-2 border-gray-200 text-center">
              <p className="text-gray-500 font-medium">
                GHG Intensity Comparison Chart
              </p>
              <div className="mt-4 flex justify-center gap-4">
                {comparisons.slice(0, 3).map((comp) => (
                  <div
                    key={comp.routeId}
                    className="flex flex-col items-center"
                  >
                    <div
                      className="w-12 bg-blue-500 rounded-t"
                      style={{
                        height: `${(comp.comparisonGhgIntensity / 100) * 150}px`,
                        minHeight: "20px",
                      }}
                    ></div>
                    <p className="text-xs font-medium mt-2">{comp.routeId}</p>
                    <p className="text-xs text-gray-500">
                      {comp.comparisonGhgIntensity.toFixed(1)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
