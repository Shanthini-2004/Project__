import React, { useState, useEffect } from "react";
import { apiClient } from "../../../infrastructure/ApiClient";
import { Route } from "../../../core/domain/types";

export default function RoutesTab() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    vesselType: "",
    fuelType: "",
    year: "",
  });

  useEffect(() => {
    loadRoutes();
  }, []);

  const loadRoutes = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getRoutes();
      setRoutes(data);
    } catch (error) {
      console.error("Error loading routes:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSetBaseline = async (routeId: string) => {
    try {
      await apiClient.setBaseline(routeId);
      await loadRoutes();
    } catch (error) {
      console.error("Error setting baseline:", error);
    }
  };

  const filteredRoutes = routes.filter((route) => {
    if (filters.vesselType && route.vesselType !== filters.vesselType)
      return false;
    if (filters.fuelType && route.fuelType !== filters.fuelType) return false;
    if (filters.year && route.year !== parseInt(filters.year)) return false;
    return true;
  });

  const uniqueVesselTypes = [...new Set(routes.map((r) => r.vesselType))];
  const uniqueFuelTypes = [...new Set(routes.map((r) => r.fuelType))];
  const uniqueYears = [...new Set(routes.map((r) => r.year))];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-4">Routes Management</h2>

        {/* Filters */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Vessel Type
            </label>
            <select
              value={filters.vesselType}
              onChange={(e) =>
                setFilters({ ...filters, vesselType: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500"
            >
              <option value="">All Types</option>
              {uniqueVesselTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fuel Type
            </label>
            <select
              value={filters.fuelType}
              onChange={(e) =>
                setFilters({ ...filters, fuelType: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500"
            >
              <option value="">All Types</option>
              {uniqueFuelTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Year
            </label>
            <select
              value={filters.year}
              onChange={(e) => setFilters({ ...filters, year: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500"
            >
              <option value="">All Years</option>
              {uniqueYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Routes Table */}
        {loading ? (
          <div className="text-center py-8 text-gray-500">
            Loading routes...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b-2 border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">
                    Route ID
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Vessel Type
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Fuel Type
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">Year</th>
                  <th className="px-4 py-3 text-right font-semibold">
                    GHG Intensity
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Fuel (t)
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Distance (km)
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Emissions (t)
                  </th>
                  <th className="px-4 py-3 text-center font-semibold">
                    Baseline
                  </th>
                  <th className="px-4 py-3 text-center font-semibold">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredRoutes.map((route) => (
                  <tr
                    key={route.id}
                    className="border-b border-gray-200 hover:bg-gray-50"
                  >
                    <td className="px-4 py-3 font-medium">{route.routeId}</td>
                    <td className="px-4 py-3">{route.vesselType}</td>
                    <td className="px-4 py-3">{route.fuelType}</td>
                    <td className="px-4 py-3 text-right">{route.year}</td>
                    <td className="px-4 py-3 text-right">
                      {route.ghgIntensity.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {route.fuelConsumption.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {route.distance.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {route.totalEmissions.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {route.isBaseline ? (
                        <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-semibold">
                          ✓ Baseline
                        </span>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {!route.isBaseline && (
                        <button
                          onClick={() => handleSetBaseline(route.routeId)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-xs font-medium transition-colors"
                        >
                          Set Baseline
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
