import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';

const empty = { name: '', age: '' };
function Register() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(empty);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);

  async function refresh(method, id, data) {
    setBusy(true);
    setError('');
    try {
      if (method) {
        const result = await fetch('/students' + (id ? '/' + id : ''), {
          method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
        });
        if (!result.ok) throw new Error('Change failed. Check the record and retry.');
        setForm(empty);
        setQuery('');
      }
      const response = await fetch('/students');
      if (!response.ok) throw new Error('Could not load students.');
      setRows(await response.json());
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  useEffect(() => { refresh(); }, []);
  const visible = rows.filter(row => row.name.toLowerCase().includes(query.toLowerCase()));

  return <>
    <small>HARIOM MOURYA / SEMESTER III</small>
    <h1>Class register</h1>
    <p>Public MERN demo. Use fictional data only. Anyone can edit records, and they may reset when the server sleeps.</p>
    <p><a href="https://github.com/hariommourya/FSD-Semester-III/tree/main/Experiments/12-Student-Management">View source on GitHub</a></p>
    <form onSubmit={event => {
      event.preventDefault();
      refresh(form._id ? 'PUT' : 'POST', form._id, { name: form.name, age: Number(form.age) });
    }}>
      <input required maxLength={80} aria-label="Name" placeholder="Student name" value={form.name}
        onChange={e => setForm({ ...form, name: e.target.value })} />
      <input required type="number" min="1" max="120" aria-label="Age" placeholder="Age" value={form.age}
        onChange={e => setForm({ ...form, age: e.target.value })} />
      <button disabled={busy || !form.name.trim()}>{form._id ? 'Save changes' : 'Add student'}</button>
      {form._id && <button type="button" onClick={() => setForm(empty)}>Cancel</button>}
    </form>
    <header><b>{visible.length} of {rows.length} students</b>
      <input type="search" aria-label="Search" placeholder="Search by name" value={query}
        onChange={e => setQuery(e.target.value)} /></header>
    {error && <p role="alert">{error} <button onClick={() => refresh()}>Reload</button></p>}
    {busy ? <p>Loading…</p> : !visible.length && !error && <p>{query ? 'No matches.' : 'Add your first student above.'}</p>}
    {visible.map(row => <article key={row._id}>
      <strong>{row.name}</strong>Age {row.age}
      <button disabled={busy} onClick={() => setForm(row)}>Edit</button>
      <button disabled={busy} onClick={() => {
        if (confirm('Delete ' + row.name + '?')) refresh('DELETE', row._id);
      }}>Delete</button>
    </article>)}
  </>;
}
createRoot(document.getElementById('root')).render(<Register />);
