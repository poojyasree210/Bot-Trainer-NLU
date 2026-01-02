import React, { useState } from "react";
import axios from "axios";
import { supabase } from "@/integrations/supabase/client";

const AnnotationView = () => {
  const [text, setText] = useState(""); // User input
  const [result, setResult] = useState<any>(null); // Model output
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Analyze text using FastAPI backend
  const analyzeText = async () => {
    if (!text.trim()) return alert("Please enter a sentence!");
    try {
      setLoading(true);
      const response = await axios.post("http://127.0.0.1:8000/predict", { text });
      setResult(response.data);
    } catch (err) {
      console.error("Error analyzing text:", err);
      alert("Model API not reachable. Make sure FastAPI is running!");
    } finally {
      setLoading(false);
    }
  };

  // Add new entity row
  const addEntity = () => {
    if (!result) return;
    const updated = [...(result.entities || []), { entity: "", value: "" }];
    setResult({ ...result, entities: updated });
  };

  // Save annotation to Supabase
  const saveAnnotation = async () => {
    if (!result) return alert("No data to save!");
    try {
      setSaving(true);
      const { error } = await supabase.from("annotations" as any).insert([
        {
          text: result.text,
          intent: result.intent,
          entities: result.entities || [],
        },
      ]);
      if (error) throw error;
      alert("✅ Annotation saved successfully!");
      setResult(null);
      setText("");
    } catch (err: any) {
      console.error("Save error:", err);
      alert("❌ Failed to save annotation!\n" + (err.message || "Unknown error"));
    } finally {
      setSaving(false);
    }
  };

  // Safe entities array
  const entities = result?.entities || [];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-6">
      <h1 className="text-3xl font-bold mb-6 text-center">Annotation Interface</h1>

      {/* Text Input */}
      <textarea
        className="w-full max-w-2xl border border-gray-300 rounded p-3 mb-4 shadow-sm"
        rows={3}
        placeholder="Enter a sentence (e.g. Book a flight to Paris tomorrow)"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      {/* Analyze Button */}
      <button
        onClick={analyzeText}
        disabled={loading}
        className="bg-blue-600 text-white px-5 py-2 rounded hover:bg-blue-700 transition"
      >
        {loading ? "Analyzing..." : "Analyze"}
      </button>

      {/* Display Results */}
      {result && (
        <div className="bg-white shadow-md rounded p-6 mt-6 w-full max-w-2xl">
          <h2 className="text-xl font-semibold mb-4 text-center">Model Prediction</h2>

          {/* Editable Intent */}
          <div className="mb-4">
            <label className="block font-semibold mb-1">Intent:</label>
            <input
              type="text"
              value={result.intent}
              onChange={(e) => setResult({ ...result, intent: e.target.value })}
              className="border border-gray-300 rounded p-2 w-full"
            />
          </div>

          {/* Entities Section */}
          <h3 className="font-semibold mb-2">Entities:</h3>
          {entities.length > 0 ? (
            entities.map((ent: any, idx: number) => (
              <div key={idx} className="flex items-center gap-2 mb-2">
                <input
                  type="text"
                  value={ent.value}
                  onChange={(e) => {
                    const updated = [...entities];
                    updated[idx].value = e.target.value;
                    setResult({ ...result, entities: updated });
                  }}
                  placeholder="Entity value"
                  className="border border-gray-300 rounded p-2 flex-1"
                />
                <input
                  type="text"
                  value={ent.entity}
                  onChange={(e) => {
                    const updated = [...entities];
                    updated[idx].entity = e.target.value;
                    setResult({ ...result, entities: updated });
                  }}
                  placeholder="Entity label"
                  className="border border-gray-300 rounded p-2 flex-1"
                />
                <button
                  onClick={() => {
                    const updated = entities.filter((_: any, i: number) => i !== idx);
                    setResult({ ...result, entities: updated });
                  }}
                  className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
                >
                  Delete
                </button>
              </div>
            ))
          ) : (
            <p className="text-gray-500">No entities detected.</p>
          )}

          {/* Add Entity Button */}
          <button
            onClick={addEntity}
            className="mt-3 bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
          >
            + Add Entity
          </button>

          {/* Save Button */}
          <div className="mt-6 flex justify-center">
            <button
              onClick={saveAnnotation}
              disabled={saving}
              className="bg-purple-600 text-white px-6 py-2 rounded hover:bg-purple-700 transition"
            >
              {saving ? "Saving..." : "Save Annotation"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnnotationView;
