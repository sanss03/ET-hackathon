import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Upload, CheckCircle, AlertCircle, ChevronRight } from "lucide-react";
import api from "../api/client.js";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import SeverityBadge from "../components/SeverityBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";

export default function Compliance() {
  const [specFile, setSpecFile] = useState(null);
  const [submFile, setSubmFile] = useState(null);
  const [vendorName, setVendorName] = useState("");
  const [poNumber, setPoNumber] = useState("");
  const [equipmentItemId, setEquipmentItemId] = useState("eq-ups-moda-001");
  const [uploadingSpec, setUploadingSpec] = useState(false);
  const [uploadingSubm, setUploadingSubm] = useState(false);
  const [specDocId, setSpecDocId] = useState(null);
  const [currentPoId, setCurrentPoId] = useState("po-ps1500-001");
  const [runningCheck, setRunningCheck] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [selectedNcr, setSelectedNcr] = useState(null);
  const [status, setStatus] = useState("");

  const [equipmentList, setEquipmentList] = useState([]);

  useEffect(() => {
    api
      .getEquipmentItems()
      .then((data) => setEquipmentList(data.equipment_items || []))
      .catch(() => {});
  }, []);

  const navigate = useNavigate();

  async function handleSpecUpload() {
    if (!specFile) return;
    const formData = new FormData();
    formData.append("file", specFile);
    try {
      setUploadingSpec(true);
      setError(null);
      setStatus("Extracting and parsing specification...");
      const data = await api.uploadSpecification(formData);
      setSpecDocId(data.document_id);
      setStatus(
        `✓ Specification ready — ${data.clauses_extracted} clauses extracted`,
      );
    } catch (err) {
      setError(err.message);
      setStatus("");
    } finally {
      setUploadingSpec(false);
    }
  }

  async function handleSubmittalUpload() {
    if (!submFile || !vendorName || !poNumber) {
      setError("Please provide submittal file, vendor name, and PO number");
      return;
    }
    const formData = new FormData();
    formData.append("file", submFile);
    formData.append("vendor_name", vendorName);
    formData.append("po_number", poNumber);
    formData.append("equipment_item_id", equipmentItemId);
    try {
      setUploadingSubm(true);
      setError(null);
      setStatus("Parsing vendor submittal attributes...");
      const data = await api.uploadSubmittal(formData);
      setCurrentPoId(data.po_id);
      setStatus(
        `✓ Submittal ready — ${data.attributes_extracted} attributes extracted`,
      );
    } catch (err) {
      setError(err.message);
      setStatus("");
    } finally {
      setUploadingSubm(false);
    }
  }

  async function handleRunCheck() {
    if (!currentPoId) {
      setError(
        "No purchase order to check. Upload a submittal first or use seeded PO.",
      );
      return;
    }
    try {
      setRunningCheck(true);
      setError(null);
      setSelectedNcr(null);
      setStatus("Running Spec Compliance Agent...");
      const data = await api.runComplianceCheck(currentPoId);
      setResults(data);
      setStatus(
        `✓ Check complete — ${data.summary?.total || 0} deviations found`,
      );
    } catch (err) {
      setError(err.message);
      setStatus("");
    } finally {
      setRunningCheck(false);
    }
  }

  return (
    <motion.div
      className="max-w-7xl mx-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-text mb-2">
          Specification Compliance
        </h1>
        <p className="text-text-muted">
          Upload specifications and vendor submittals to automatically detect compliance deviations
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left panel — Upload */}
        <motion.div
          className="lg:col-span-1 space-y-4"
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          {/* Spec upload */}
          <motion.div
            className="card p-6"
            whileHover={{ y: -2 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Upload size={20} className="text-primary" />
              <h2 className="font-semibold text-text text-sm">
                1. Specification PDF
              </h2>
            </div>
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setSpecFile(e.target.files[0])}
              className="block w-full text-sm text-text-muted file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-sm file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
            />
            {specFile && (
              <p className="text-xs text-text-muted mt-2 truncate">
                ✓ {specFile.name}
              </p>
            )}
            <button
              onClick={handleSpecUpload}
              disabled={!specFile || uploadingSpec}
              className="mt-4 w-full btn-primary disabled:opacity-50 text-sm"
            >
              {uploadingSpec ? "Uploading..." : "Upload Specification"}
            </button>
          </motion.div>

          {/* Submittal upload */}
          <motion.div
            className="card p-6"
            whileHover={{ y: -2 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Upload size={20} className="text-accent" />
              <h2 className="font-semibold text-text text-sm">
                2. Vendor Submittal PDF
              </h2>
            </div>
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setSubmFile(e.target.files[0])}
              className="block w-full text-sm text-text-muted file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-sm file:bg-accent/10 file:text-accent hover:file:bg-accent/20"
            />
            {submFile && (
              <p className="text-xs text-text-muted mt-2 truncate">
                ✓ {submFile.name}
              </p>
            )}
            <input
              type="text"
              placeholder="Vendor name"
              value={vendorName}
              onChange={(e) => setVendorName(e.target.value)}
              className="mt-3 w-full border border-border rounded-lg px-3 py-2 text-sm text-text placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <input
              type="text"
              placeholder="PO number"
              value={poNumber}
              onChange={(e) => setPoNumber(e.target.value)}
              className="mt-2 w-full border border-border rounded-lg px-3 py-2 text-sm text-text placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <select
              value={equipmentItemId}
              onChange={(e) => setEquipmentItemId(e.target.value)}
              className="mt-2 w-full border border-border rounded-lg px-3 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary/40 bg-card"
            >
              {equipmentList.length === 0 ? (
                <option value="eq-ups-moda-001">
                  EQ-UPS-MODA-001 (default)
                </option>
              ) : (
                equipmentList.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.item_code} — {eq.description}
                  </option>
                ))
              )}
            </select>
            <button
              onClick={handleSubmittalUpload}
              disabled={!submFile || uploadingSubm}
              className="mt-4 w-full btn-primary disabled:opacity-50 text-sm"
            >
              {uploadingSubm ? "Uploading..." : "Upload Submittal"}
            </button>
          </motion.div>

          {/* Run check */}
          <motion.div
            className="card p-6"
            whileHover={{ y: -2 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle size={20} className="text-success" />
              <h2 className="font-semibold text-text text-sm">
                3. Run Compliance Check
              </h2>
            </div>
            <p className="text-xs text-text-muted mb-4">
              Using PO:{" "}
              <code className="bg-slate-100 text-text px-1.5 py-0.5 rounded font-mono text-xs">{currentPoId}</code>
            </p>
            <button
              onClick={handleRunCheck}
              disabled={runningCheck}
              className="w-full bg-success hover:bg-success/90 disabled:opacity-50 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
            >
              {runningCheck ? "Running Agent..." : "Run Compliance Check"}
            </button>
          </motion.div>

          {/* Status */}
          {(status || error) && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-lg px-4 py-3 text-sm font-medium ${
                error
                  ? "bg-danger/10 text-danger border border-danger/20"
                  : "bg-success/10 text-success border border-success/20"
              }`}
            >
              {error || status}
            </motion.div>
          )}
        </motion.div>

        {/* Right panel — Results */}
        <motion.div
          className="lg:col-span-2"
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          {runningCheck ? (
            <LoadingSpinner message="Spec Compliance Agent running — comparing requirements..." />
          ) : results ? (
            <div className="space-y-6">
              {/* Summary bar */}
              <motion.div
                className="card p-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-4">
                    <SeverityBadge
                      severity={
                        results.compliance_status === "COMPLIANT"
                          ? "PASS"
                          : "CRITICAL"
                      }
                    />
                    <div>
                      <p className="font-semibold text-text">
                        {results.vendor_name || "Vendor"}
                      </p>
                      <p className="text-sm text-text-muted">
                        {results.po_number}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-6 text-sm">
                    <div className="text-center">
                      <p className="text-danger font-bold">{results.summary?.critical || 0}</p>
                      <p className="text-xs text-text-muted">Critical</p>
                    </div>
                    <div className="text-center">
                      <p className="text-warning font-bold">{results.summary?.major || 0}</p>
                      <p className="text-xs text-text-muted">Major</p>
                    </div>
                    <div className="text-center">
                      <p className="text-accent font-bold">{results.summary?.minor || 0}</p>
                      <p className="text-xs text-text-muted">Minor</p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Deviations table */}
              {results.deviations && results.deviations.length > 0 ? (
                <motion.div
                  className="card overflow-hidden"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-50 border-b border-border">
                        <tr>
                          <th className="text-left px-6 py-4 font-semibold text-text">
                            Attribute
                          </th>
                          <th className="text-left px-6 py-4 font-semibold text-text">
                            Specified
                          </th>
                          <th className="text-left px-6 py-4 font-semibold text-text">
                            Submitted
                          </th>
                          <th className="text-left px-6 py-4 font-semibold text-text">
                            Deviation
                          </th>
                          <th className="text-left px-6 py-4 font-semibold text-text">
                            Severity
                          </th>
                          <th className="text-left px-6 py-4 font-semibold text-text">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {results.deviations.map((dev, idx) => (
                          <motion.tr
                            key={dev.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 + idx * 0.05 }}
                            onClick={() =>
                              setSelectedNcr(dev.ncr_id ? { ...dev } : null)
                            }
                            className={`cursor-pointer transition-colors ${
                              dev.severity === "CRITICAL"
                                ? "bg-danger/5 hover:bg-danger/10"
                                : dev.severity === "MAJOR"
                                  ? "bg-warning/5 hover:bg-warning/10"
                                  : "hover:bg-slate-50"
                            }`}
                          >
                            <td className="px-6 py-4 font-mono text-xs text-text">
                              {dev.attribute_name?.replace(/_/g, " ")}
                            </td>
                            <td className="px-6 py-4 text-text-muted">
                              {dev.specified_value}
                            </td>
                            <td className="px-6 py-4 text-text-muted">
                              {dev.submitted_value}
                            </td>
                            <td className="px-6 py-4 text-text-muted">
                              {dev.deviation_pct != null
                                ? `${dev.deviation_pct.toFixed(1)}%`
                                : "Mismatch"}
                            </td>
                            <td className="px-6 py-4">
                              <SeverityBadge severity={dev.severity} />
                            </td>
                            <td className="px-6 py-4">
                              {dev.ncr_id && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(`/ncr/${dev.ncr_id}`);
                                  }}
                                  className="text-primary hover:text-primary-hover text-xs font-medium transition-colors"
                                >
                                  View NCR →
                                </button>
                              )}
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  className="card p-8 text-center bg-gradient-to-br from-success/5 to-success/0"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <CheckCircle className="w-12 h-12 text-success/60 mx-auto mb-3" />
                  <p className="text-success font-semibold">
                    All requirements compliant
                  </p>
                  <p className="text-text-muted text-sm mt-1">
                    No deviations detected
                  </p>
                </motion.div>
              )}

              {/* NCR inline panel */}
              <motion.div
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: selectedNcr && selectedNcr.ncr_id ? 1 : 0, y: selectedNcr && selectedNcr.ncr_id ? 0 : 20 }}
                className={selectedNcr && selectedNcr.ncr_id ? "card p-6 bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-primary/20" : "hidden"}
              >
                {selectedNcr && selectedNcr.ncr_id && (
                  <>
                    <div className="flex items-start justify-between mb-6">
                      <div>
                        <SeverityBadge severity={selectedNcr.severity} />
                        <h3 className="font-semibold mt-3 text-lg text-text">
                          {selectedNcr.attribute_name
                            ?.replace(/_/g, " ")
                            .toUpperCase()}{" "}
                          Non-Conformance
                        </h3>
                      </div>
                      <button
                        onClick={() => setSelectedNcr(null)}
                        className="text-text-muted hover:text-text text-2xl transition-colors"
                      >
                        ×
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm mb-6">
                      <div className="p-4 bg-card rounded-lg border border-success/20">
                        <p className="text-text-muted text-xs font-medium">Specified</p>
                        <p className="font-semibold text-success mt-1">
                          {selectedNcr.specified_value}
                        </p>
                      </div>
                      <div className="p-4 bg-card rounded-lg border border-danger/20">
                        <p className="text-text-muted text-xs font-medium">Submitted</p>
                        <p className="font-semibold text-danger mt-1">
                          {selectedNcr.submitted_value}
                        </p>
                      </div>
                      <div className="p-4 bg-card rounded-lg border border-border">
                        <p className="text-text-muted text-xs font-medium">Clause</p>
                        <p className="font-mono text-text mt-1">{selectedNcr.clause_number}</p>
                      </div>
                      <div className="p-4 bg-card rounded-lg border border-border">
                        <p className="text-text-muted text-xs font-medium">Conformance</p>
                        <p className="font-semibold text-primary mt-1">
                          {(selectedNcr.w_conform * 100).toFixed(0)}%
                        </p>
                      </div>
                    </div>

                    <div className="bg-card rounded-lg border border-border p-4 mb-4">
                      <p className="text-sm text-text">
                        {selectedNcr.justification}
                      </p>
                    </div>

                    <div className="bg-primary/5 rounded-lg border border-primary/20 p-4 mb-6">
                      <p className="text-text-muted text-xs font-semibold mb-2">Recommended Action</p>
                      <p className="text-text text-sm">
                        {selectedNcr.recommended_action}
                      </p>
                    </div>

                    <button
                      onClick={() => navigate(`/ncr/${selectedNcr.ncr_id}`)}
                      className="w-full btn-primary inline-flex items-center justify-center gap-2"
                    >
                      View Full NCR
                      <ChevronRight size={18} />
                    </button>
                  </>
                )}
              </motion.div>
            </div>
          ) : (
            <motion.div
              className="card h-64 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <EmptyState
                title="No compliance results yet"
                description="Upload a specification and vendor submittal, then click Run Compliance Check"
              />
            </motion.div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
