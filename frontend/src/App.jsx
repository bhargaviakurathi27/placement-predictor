import { useState } from "react";

const API_URL = "https://placement-predictor-api-2giq.onrender.com/predict";

const initialForm = {
  ssc_p: "",
  hsc_p: "",
  degree_p: "",
  etest_p: "",
  mba_p: "",
  gender: "M",
  ssc_b: "Central",
  hsc_b: "Central",
  hsc_s: "Commerce",
  degree_t: "Comm&Mgmt",
  workex: "No",
  specialisation: "Mkt&HR",
};

const percentFields = [
  { name: "ssc_p", label: "10th % (SSC)" },
  { name: "hsc_p", label: "12th % (HSC)" },
  { name: "degree_p", label: "Degree %" },
  { name: "etest_p", label: "Employability Test %" },
  { name: "mba_p", label: "MBA %" },
];

const selectFields = [
  { name: "gender", label: "Gender", options: [["M", "Male"], ["F", "Female"]] },
  { name: "ssc_b", label: "10th Board", options: [["Central", "Central"], ["Others", "Others"]] },
  { name: "hsc_b", label: "12th Board", options: [["Central", "Central"], ["Others", "Others"]] },
  { name: "hsc_s", label: "12th Stream", options: [["Commerce", "Commerce"], ["Science", "Science"], ["Arts", "Arts"]] },
  { name: "degree_t", label: "Degree Type", options: [["Comm&Mgmt", "Comm & Mgmt"], ["Sci&Tech", "Sci & Tech"], ["Others", "Others"]] },
  { name: "workex", label: "Work Experience", options: [["No", "No"], ["Yes", "Yes"]] },
  { name: "specialisation", label: "MBA Specialisation", options: [["Mkt&HR", "Marketing & HR"], ["Mkt&Fin", "Marketing & Finance"]] },
];

function App() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    // Convert percentage fields from text to numbers
    const payload = { ...form };
    percentFields.forEach((f) => {
      payload[f.name] = parseFloat(form[f.name]);
    });

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Server error");
      setResult(await res.json());
    } catch (err) {
      setError("Could not reach the API. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200";

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-lg sm:p-10">
        <h1 className="text-3xl font-bold text-blue-600">Placement Predictor</h1>
        <p className="mt-2 text-slate-600">
          Enter your academic details to estimate your campus placement chances.
        </p>

        <form onSubmit={handleSubmit} className="mt-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {percentFields.map((f) => (
              <div key={f.name}>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {f.label}
                </label>
                <input
                  type="number"
                  name={f.name}
                  value={form[f.name]}
                  onChange={handleChange}
                  min="0"
                  max="100"
                  step="0.01"
                  required
                  className={inputClass}
                />
              </div>
            ))}

            {selectFields.map((f) => (
              <div key={f.name}>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {f.label}
                </label>
                <select
                  name={f.name}
                  value={form[f.name]}
                  onChange={handleChange}
                  className={inputClass}
                >
                  {f.options.map(([value, text]) => (
                    <option key={value} value={value}>
                      {text}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-8 w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Predicting..." : "Predict Placement"}
          </button>
        </form>

        {error && (
          <div className="mt-6 rounded-lg bg-red-50 p-4 text-red-700">{error}</div>
        )}

        {result && (
          <div
            className={`mt-6 rounded-xl p-6 ${
              result.placed ? "bg-green-50" : "bg-amber-50"
            }`}
          >
            <p
              className={`text-2xl font-bold ${
                result.placed ? "text-green-700" : "text-amber-700"
              }`}
            >
              {result.placed ? "Likely to be Placed" : "Placement chances are lower"}
            </p>
            <p className="mt-1 text-slate-700">
              Placement probability: {result.placement_probability}%
            </p>
            <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full ${
                  result.placed ? "bg-green-500" : "bg-amber-500"
                }`}
                style={{ width: `${result.placement_probability}%` }}
              />
            </div>
          </div>
        )}

        <p className="mt-8 text-xs text-slate-500">
          Trained on a small public dataset (215 students) for learning purposes.
          Not a real placement guarantee.
        </p>
      </div>
    </div>
  );
}

export default App;