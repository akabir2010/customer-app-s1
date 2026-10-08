import { useCallback, useEffect, useState } from "react";

const emptyCustomer = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  company: "",
  city: "",
  state: "",
  country: "",
};

const fields = [
  ["first_name", "First name", true],
  ["last_name", "Last name", true],
  ["email", "Email address", true],
  ["phone", "Phone", false],
  ["company", "Company", false],
  ["city", "City", false],
  ["state", "State", false],
  ["country", "Country", false],
];

async function request(path, options) {
  const response = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const details = body.errors?.join(", ");
    throw new Error(details || body.message || "Something went wrong.");
  }
  return response.status === 204 ? null : response.json();
}

function App() {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(emptyCustomer);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setCustomers(await request("/customers"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const resetForm = () => {
    setForm(emptyCustomer);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const payload = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [key, value.trim() || null]),
    );
    try {
      await request(editingId ? `/customers/${editingId}` : "/customers", {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      setNotice(editingId ? "Customer updated." : "Customer added.");
      resetForm();
      await loadCustomers();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (customer) => {
    setEditingId(customer.id);
    setForm(
      Object.fromEntries(
        Object.keys(emptyCustomer).map((key) => [key, customer[key] || ""]),
      ),
    );
    setError("");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const removeCustomer = async (customer) => {
    if (!window.confirm(`Delete ${customer.first_name} ${customer.last_name}?`)) {
      return;
    }
    setError("");
    setNotice("");
    try {
      await request(`/customers/${customer.id}`, { method: "DELETE" });
      setNotice("Customer deleted.");
      await loadCustomers();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredCustomers = customers.filter((customer) =>
    [
      customer.first_name,
      customer.last_name,
      customer.email,
      customer.company,
      customer.city,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <main className="page">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Customer Directory home">
          <span className="brand-mark">C</span>
          <span>Customer<span className="brand-light">Desk</span></span>
        </a>
        <a className="api-link" href="http://127.0.0.1:8000/docs" target="_blank" rel="noreferrer">
          API documentation <span aria-hidden="true">↗</span>
        </a>
      </header>

      <section className="intro">
        <div>
          <p className="eyebrow">CUSTOMER RELATIONSHIPS</p>
          <h1>Your people, <span>in one place.</span></h1>
          <p className="subtitle">A clear view of your customers and the details that matter.</p>
        </div>
        <div className="customer-count">
          <span className="count-number">{customers.length}</span>
          <span className="count-label">TOTAL CUSTOMERS</span>
        </div>
      </section>

      {(error || notice) && (
        <div className={`message ${error ? "message-error" : "message-success"}`} role="status">
          <span>{error || notice}</span>
          <button type="button" className="message-close" onClick={() => { setError(""); setNotice(""); }} aria-label="Dismiss">×</button>
        </div>
      )}

      <section className="form-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{editingId ? "CUSTOMER DETAILS" : "GET STARTED"}</p>
            <h2>{editingId ? "Update customer" : "Add a customer"}</h2>
          </div>
          {editingId && <button className="text-button" type="button" onClick={resetForm}>Cancel editing</button>}
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            {fields.map(([name, label, required]) => (
              <label className="field" key={name}>
                <span>{label}{required && <b className="required"> *</b>}</span>
                <input
                  type={name === "email" ? "email" : "text"}
                  name={name}
                  value={form[name]}
                  onChange={(event) => setForm({ ...form, [name]: event.target.value })}
                  maxLength={name === "email" ? 255 : name === "phone" ? 30 : name === "company" ? 200 : 100}
                  required={required}
                  placeholder={name === "email" ? "name@company.com" : `Enter ${label.toLowerCase()}`}
                />
              </label>
            ))}
          </div>
          <div className="form-footer">
            <span className="form-hint"><b>*</b> Required fields</span>
            <button className="primary-button" type="submit" disabled={saving}>
              <span aria-hidden="true">{editingId ? "✓" : "+"}</span>
              {saving ? "Saving..." : editingId ? "Save changes" : "Add customer"}
            </button>
          </div>
        </form>
      </section>

      <section className="directory">
        <div className="directory-heading">
          <div>
            <p className="eyebrow">YOUR DATABASE</p>
            <h2>Customer directory <span className="result-count">{filteredCustomers.length}</span></h2>
          </div>
          <label className="search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              placeholder="Search customers..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search customers"
            />
          </label>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>NAME</th><th>COMPANY</th><th>LOCATION</th><th>PHONE</th><th className="actions-heading">ACTIONS</th></tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className="empty-state" colSpan="5">Loading customers...</td></tr>
              ) : filteredCustomers.length === 0 ? (
                <tr><td className="empty-state" colSpan="5">{search ? "No customers match your search." : "No customers yet. Add your first customer above."}</td></tr>
              ) : filteredCustomers.map((customer) => (
                <tr key={customer.id}>
                  <td>
                    <div className="person">
                      <span className="avatar">{customer.first_name[0]}{customer.last_name[0]}</span>
                      <span className="person-details"><strong>{customer.first_name} {customer.last_name}</strong><small>{customer.email}</small></span>
                    </div>
                  </td>
                  <td>{customer.company || <span className="muted">—</span>}</td>
                  <td>{[customer.city, customer.state].filter(Boolean).join(", ") || <span className="muted">—</span>}</td>
                  <td>{customer.phone || <span className="muted">—</span>}</td>
                  <td>
                    <div className="row-actions">
                      <button className="icon-button edit-button" type="button" onClick={() => startEditing(customer)} aria-label={`Edit ${customer.first_name} ${customer.last_name}`} title="Edit">✎</button>
                      <button className="icon-button delete-button" type="button" onClick={() => removeCustomer(customer)} aria-label={`Delete ${customer.first_name} ${customer.last_name}`} title="Delete">⌫</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <footer className="footer">CustomerDesk <span>·</span> Simple customer management</footer>
    </main>
  );
}

export default App;
