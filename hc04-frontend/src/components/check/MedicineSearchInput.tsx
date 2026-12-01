"use client";

import { useEffect, useState } from "react";
import { Loader2, Pill, Plus, Search, Sparkles } from "lucide-react";

import { ApiClientError, searchMedicines } from "@/lib/api";
import type { MedicationInput, MedicineSearchItem } from "@/types/api";

interface MedicineSearchInputProps {
  onAddMedication: (medication: MedicationInput) => void;
  onLoadSampleList: () => void;
}

export function MedicineSearchInput({
  onAddMedication,
  onLoadSampleList,
}: MedicineSearchInputProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MedicineSearchItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<MedicineSearchItem | null>(null);

  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [strength, setStrength] = useState("");
  const [dose, setDose] = useState("1 tablet");
  const [frequency, setFrequency] = useState("once daily");
  const [route, setRoute] = useState("oral");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearchError(null);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      setSearchError(null);
      try {
        const res = await searchMedicines(trimmed, 12);
        setResults(res.results);
      } catch (err) {
        setResults([]);
        if (err instanceof ApiClientError) {
          setSearchError(`${err.message} (${err.code})`);
        } else {
          setSearchError("Unable to search reference medicines.");
        }
      } finally {
        setSearching(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelectSuggestion = (item: MedicineSearchItem) => {
    setSelectedItem(item);
    setName(item.brand_names[0] || item.generic_name);
    setBrand(item.brand_names[0] || "");
    setStrength(item.strengths[0] || "");
    setRoute(item.dosage_forms.includes("gel") ? "topical" : "oral");
    setQuery("");
    setResults([]);
    setFormError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = name.trim();
    if (!cleanedName) {
      setFormError("Please enter or select a medicine name.");
      return;
    }

    onAddMedication({
      name: cleanedName,
      brand: brand.trim() || null,
      strength: strength.trim() || null,
      dose: dose.trim() || null,
      frequency: frequency.trim() || null,
      route: route.trim() || null,
    });

    setSelectedItem(null);
    setName("");
    setBrand("");
    setStrength("");
    setDose("1 tablet");
    setFrequency("once daily");
    setRoute("oral");
    setFormError(null);
  };

  return (
    <div className="space-y-5">
      {/* Live Autocomplete Search */}
      <div className="space-y-2 relative">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Search Reference Catalog (Brand or Generic)
          </label>
          <button
            type="button"
            onClick={onLoadSampleList}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 px-2.5 py-1 rounded-lg transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Load Sample Demo List
          </button>
        </div>

        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search e.g. Paracetamol, Dolo 650, Warf, Ecosprin, Metformin..."
            className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-10 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
          {searching && (
            <Loader2 className="h-4 w-4 text-teal-600 animate-spin absolute right-3.5 top-1/2 -translate-y-1/2" />
          )}
        </div>

        {searchError && (
          <p className="text-xs text-red-600">{searchError}</p>
        )}

        {results.length > 0 && (
          <ul className="absolute z-20 left-0 right-0 mt-1 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg divide-y divide-slate-100">
            {results.map((item) => (
              <li key={item.medicine_id}>
                <button
                  type="button"
                  onClick={() => handleSelectSuggestion(item)}
                  className="w-full text-left px-4 py-3 hover:bg-teal-50/60 transition-colors flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-slate-900">
                      {item.generic_name}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">
                      {item.medicine_id}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
                    <span>Brands: {item.brand_names.join(", ")}</span>
                    <span className="text-slate-300">·</span>
                    <span className="text-teal-700 font-medium">
                      {item.active_ingredients.join(" + ")}
                    </span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Selected or Manual Medicine Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Pill className="h-4 w-4 text-teal-600" />
            <span>
              {selectedItem
                ? `Selected: ${selectedItem.generic_name}`
                : "Medicine Details (Search Result or Manual Entry)"}
            </span>
          </div>
          {selectedItem && (
            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              className="text-xs text-slate-500 hover:text-slate-800"
            >
              Clear selection
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Medicine Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setFormError(null);
              }}
              placeholder="e.g. Dolo 650 or Metformin"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Brand (if different)
            </label>
            {selectedItem && selectedItem.brand_names.length > 0 ? (
              <select
                value={brand}
                onChange={(e) => {
                  setBrand(e.target.value);
                  if (e.target.value) setName(e.target.value);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              >
                {selectedItem.brand_names.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
                <option value="">Use Generic ({selectedItem.generic_name})</option>
              </select>
            ) : (
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Optional brand name"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Strength
            </label>
            {selectedItem && selectedItem.strengths.length > 0 ? (
              <select
                value={strength}
                onChange={(e) => setStrength(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              >
                {selectedItem.strengths.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
                <option value="">Unspecified</option>
              </select>
            ) : (
              <input
                type="text"
                value={strength}
                onChange={(e) => setStrength(e.target.value)}
                placeholder="e.g. 500 mg"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Dose
            </label>
            <input
              type="text"
              value={dose}
              onChange={(e) => setDose(e.target.value)}
              placeholder="e.g. 1 tablet"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Frequency
            </label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            >
              <option value="once daily">Once daily</option>
              <option value="twice daily">Twice daily</option>
              <option value="three times daily">Three times daily</option>
              <option value="as needed">As needed</option>
              <option value="at bedtime">At bedtime</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Route / Form
            </label>
            <select
              value={route}
              onChange={(e) => setRoute(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            >
              <option value="oral">Oral</option>
              <option value="topical">Topical</option>
              <option value="injection">Injection</option>
              <option value="inhalation">Inhalation</option>
            </select>
          </div>
        </div>

        {formError && <p className="text-xs text-red-600">{formError}</p>}

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add to Medicine List
          </button>
        </div>
      </form>
    </div>
  );
}
