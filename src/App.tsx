import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'

type PatientForm = {
  sex: string
  age: string
  patients_number_per_hour: string
  arrival_mode: string
  injury: string
  chief_complain: string
  mental: string
  pain: string
  nrs_pain: string
  sbp: string
  dbp: string
  hr: string
  rr: string
  bt: string
  saturation: string
}

type PredictionResponse = {
  predicted_priority: string | number
  probabilities?: Record<string, number>
}

type SelectOption = {
  label: string
  value: string
}

const initialForm: PatientForm = {
  sex: '',
  age: '',
  patients_number_per_hour: '',
  arrival_mode: '',
  injury: '',
  chief_complain: '',
  mental: '',
  pain: '',
  nrs_pain: '',
  sbp: '',
  dbp: '',
  hr: '',
  rr: '',
  bt: '',
  saturation: '',
}

const sexOptions: SelectOption[] = [
  { label: 'Female', value: '1' },
  { label: 'Male', value: '2' },
]

const arrivalModeOptions: SelectOption[] = [
  { label: 'Walk-in', value: '1' },
  { label: 'Public ambulance', value: '2' },
  { label: 'Private vehicle', value: '3' },
  { label: 'Private ambulance', value: '4' },
  { label: 'Other transport', value: '5' },
]

const injuryOptions: SelectOption[] = [
  { label: 'Injury related', value: '1' },
  { label: 'Not injury related', value: '2' },
]

const mentalStatusOptions: SelectOption[] = [
  { label: 'Alert', value: '1' },
  { label: 'Responds to voice', value: '2' },
  { label: 'Responds to pain', value: '3' },
  { label: 'Unresponsive', value: '4' },
]

const painOptions: SelectOption[] = [
  { label: 'No pain reported', value: '0' },
  { label: 'Pain reported', value: '1' },
]

const priorityDescriptions: Record<string, string> = {
  '1': 'Immediate attention',
  '2': 'Very urgent',
  '3': 'Urgent',
  '4': 'Less urgent',
  '5': 'Non-urgent',
}

const apiBaseUrl = import.meta.env.VITE_API_URL || '/api'
const predictEndpoint = `${apiBaseUrl.replace(/\/$/, '')}/predict`

function App() {
  const [form, setForm] = useState<PatientForm>(initialForm)
  const [result, setResult] = useState<PredictionResponse | null>(null)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const requiredComplete = useMemo(
    () =>
      Object.entries(form).every(([key, value]) => {
        if (key === 'saturation') return true
        return value.trim().length > 0
      }),
    [form],
  )

  const updateField = (field: keyof PatientForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
    setError('')
  }

  const resetForm = () => {
    setForm(initialForm)
    setResult(null)
    setError('')
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitting(true)
    setError('')
    setResult(null)

    const payload = {
      sex: Number(form.sex),
      age: Number(form.age),
      patients_number_per_hour: Number(form.patients_number_per_hour),
      arrival_mode: Number(form.arrival_mode),
      injury: Number(form.injury),
      chief_complain: form.chief_complain.trim(),
      mental: Number(form.mental),
      pain: Number(form.pain),
      nrs_pain: Number(form.nrs_pain),
      sbp: Number(form.sbp),
      dbp: Number(form.dbp),
      hr: Number(form.hr),
      rr: Number(form.rr),
      bt: Number(form.bt),
      saturation:
        form.saturation.trim() === '' ? null : Number(form.saturation),
    }

    try {
      const response = await fetch(predictEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const details = await response.json().catch(() => null)
        throw new Error(
          details?.detail
            ? 'Please check the patient details and try again.'
            : 'The triage service could not process this request.',
        )
      }

      setResult(await response.json())
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Unable to contact the triage API.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const predictedPriority = result?.predicted_priority?.toString()

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">
              NurseAssist
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-normal text-slate-950 sm:text-4xl">
              Appointment triage predictor
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
              Enter patient details using clinical labels. The app sends the
              encoded values required by the model behind the scenes.
            </p>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            API target:{' '}
            <span className="font-semibold">{predictEndpoint}</span>
          </div>
        </header>

        <form
          onSubmit={handleSubmit}
          className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]"
        >
          <section className="space-y-6">
            <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-950">
                Patient and visit details
              </h2>
              <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                <SelectField
                  label="Sex"
                  value={form.sex}
                  options={sexOptions}
                  onChange={(value) => updateField('sex', value)}
                />
                <NumberField
                  label="Age"
                  value={form.age}
                  min={0}
                  max={120}
                  suffix="years"
                  onChange={(value) => updateField('age', value)}
                />
                <NumberField
                  label="Patients per hour"
                  value={form.patients_number_per_hour}
                  min={0}
                  max={100}
                  onChange={(value) =>
                    updateField('patients_number_per_hour', value)
                  }
                />
                <SelectField
                  label="Arrival mode"
                  value={form.arrival_mode}
                  options={arrivalModeOptions}
                  onChange={(value) => updateField('arrival_mode', value)}
                />
                <SelectField
                  label="Injury status"
                  value={form.injury}
                  options={injuryOptions}
                  onChange={(value) => updateField('injury', value)}
                />
                <SelectField
                  label="Mental status"
                  value={form.mental}
                  options={mentalStatusOptions}
                  onChange={(value) => updateField('mental', value)}
                />
              </div>
              <label className="mt-4 block">
                <span className="text-sm font-medium text-slate-700">
                  Chief complaint
                </span>
                <textarea
                  value={form.chief_complain}
                  onChange={(event) =>
                    updateField('chief_complain', event.target.value)
                  }
                  minLength={2}
                  required
                  rows={3}
                  placeholder="Example: shortness of breath, abdominal pain"
                  className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
                />
              </label>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-950">
                Pain and observations
              </h2>
              <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <SelectField
                  label="Pain"
                  value={form.pain}
                  options={painOptions}
                  onChange={(value) => updateField('pain', value)}
                />
                <NumberField
                  label="Pain score"
                  value={form.nrs_pain}
                  min={0}
                  max={10}
                  suffix="/10"
                  onChange={(value) => updateField('nrs_pain', value)}
                />
                <NumberField
                  label="Systolic BP"
                  value={form.sbp}
                  min={40}
                  max={250}
                  suffix="mmHg"
                  onChange={(value) => updateField('sbp', value)}
                />
                <NumberField
                  label="Diastolic BP"
                  value={form.dbp}
                  min={20}
                  max={160}
                  suffix="mmHg"
                  onChange={(value) => updateField('dbp', value)}
                />
                <NumberField
                  label="Heart rate"
                  value={form.hr}
                  min={20}
                  max={250}
                  suffix="bpm"
                  onChange={(value) => updateField('hr', value)}
                />
                <NumberField
                  label="Respiratory rate"
                  value={form.rr}
                  min={5}
                  max={80}
                  suffix="/min"
                  onChange={(value) => updateField('rr', value)}
                />
                <NumberField
                  label="Temperature"
                  value={form.bt}
                  min={30}
                  max={45}
                  step="0.1"
                  suffix="C"
                  onChange={(value) => updateField('bt', value)}
                />
                <NumberField
                  label="Oxygen saturation"
                  value={form.saturation}
                  min={50}
                  max={100}
                  step="0.1"
                  suffix="%"
                  required={false}
                  onChange={(value) => updateField('saturation', value)}
                />
              </div>
            </div>
          </section>

          <aside className="space-y-6">
            <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-6">
              <h2 className="text-lg font-semibold text-slate-950">
                Prediction
              </h2>
              <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
                {result ? (
                  <div>
                    <p className="text-sm font-medium text-slate-600">
                      Predicted priority
                    </p>
                    <p className="mt-2 text-5xl font-semibold text-teal-700">
                      {predictedPriority}
                    </p>
                    <p className="mt-2 text-sm text-slate-700">
                      {priorityDescriptions[predictedPriority ?? ''] ??
                        'Priority returned by the model'}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm leading-6 text-slate-600">
                    Complete the required fields and submit the assessment to
                    view the model result.
                  </p>
                )}
              </div>

              {result?.probabilities ? (
                <div className="mt-5 space-y-3">
                  <h3 className="text-sm font-semibold text-slate-800">
                    Model confidence
                  </h3>
                  {Object.entries(result.probabilities).map(
                    ([priority, probability]) => (
                      <div key={priority}>
                        <div className="flex justify-between text-sm text-slate-600">
                          <span>Priority {priority}</span>
                          <span>{Math.round(probability * 100)}%</span>
                        </div>
                        <div className="mt-1 h-2 rounded-full bg-slate-200">
                          <div
                            className="h-2 rounded-full bg-teal-600"
                            style={{ width: `${probability * 100}%` }}
                          />
                        </div>
                      </div>
                    ),
                  )}
                </div>
              ) : null}

              {error ? (
                <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
                  {error}
                </div>
              ) : null}

              <div className="mt-5 flex flex-col gap-3">
                <button
                  type="submit"
                  disabled={!requiredComplete || isSubmitting}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-200 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
                >
                  {isSubmitting ? 'Predicting...' : 'Predict priority'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
                >
                  Reset form
                </button>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </main>
  )
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
        className="mt-2 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
      >
        <option value="">Select {label.toLowerCase()}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

function NumberField({
  label,
  value,
  min,
  max,
  step = '1',
  suffix,
  required = true,
  onChange,
}: {
  label: string
  value: string
  min: number
  max: number
  step?: string
  suffix?: string
  required?: boolean
  onChange: (value: string) => void
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <div className="mt-2 flex h-11 overflow-hidden rounded-lg border border-slate-300 bg-white transition focus-within:border-teal-600 focus-within:ring-4 focus-within:ring-teal-100">
        <input
          type="number"
          value={value}
          min={min}
          max={max}
          step={step}
          required={required}
          onChange={(event) => onChange(event.target.value)}
          className="min-w-0 flex-1 border-0 bg-transparent px-3 text-sm text-slate-950 outline-none"
        />
        {suffix ? (
          <span className="flex items-center border-l border-slate-200 px-3 text-sm text-slate-500">
            {suffix}
          </span>
        ) : null}
      </div>
    </label>
  )
}

export default App
