import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

const Dashboard = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState([]);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');

  const fetchExpenses = async () => {
    try {
      const res = await axios.get('https://coinly-y7wd.onrender.com/api/expenses', {
        headers: { Authorization: token }
      });
      setExpenses(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await axios.post('https://coinly-y7wd.onrender.com/api/expenses',
        { title, amount: Number(amount), category, description, date },
        { headers: { Authorization: token } }
      );
      setTitle('');
      setAmount('');
      setDescription('');
      setDate('');
      fetchExpenses();
    } catch (err) {
      console.log(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`https://coinly-y7wd.onrender.com/api/expenses/${id}`, {
        headers: { Authorization: token }
      });
      fetchExpenses();
    } catch (err) {
      console.log(err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);

  const chartData = expenses.reduce((acc, e) => {
    const found = acc.find(item => item.name === e.category);
    if (found) found.value += e.amount;
    else acc.push({ name: e.category, value: e.amount });
    return acc;
  }, []);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.headerTitle}>💰 Expense Tracker</h2>
        <div style={styles.headerRight}>
          <span style={styles.welcome}>Hello, {user?.name}!</span>
          <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
        </div>
      </div>

      <div style={styles.content}>
        <div style={styles.totalCard}>
          <p style={styles.totalLabel}>Total Expenses</p>
          <h1 style={styles.totalAmount}>₹{totalAmount}</h1>
        </div>

        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Add New Expense</h3>
          <form onSubmit={handleAdd}>
            <input style={styles.input} type="text" placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} required />
            <input style={styles.input} type="number" placeholder="Amount" value={amount} onChange={e => setAmount(e.target.value)} required />
            <select style={styles.input} value={category} onChange={e => setCategory(e.target.value)}>
              <option>Food</option>
              <option>Transport</option>
              <option>Shopping</option>
              <option>Bills</option>
              <option>Health</option>
              <option>Other</option>
            </select>
            <input style={styles.input} type="text" placeholder="Description (optional)" value={description} onChange={e => setDescription(e.target.value)} />
            <input style={styles.input} type="date" value={date} onChange={e => setDate(e.target.value)} />
            <button style={styles.button} type="submit">Add Expense</button>
          </form>
        </div>

        {chartData.length > 0 && (
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Spending by Category</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                  {chartData.map((entry, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `₹${value}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        <div style={styles.card}>
          <h3 style={styles.cardTitle}>All Expenses</h3>
          {expenses.length === 0 ? (
            <p style={{ color: '#666', textAlign: 'center' }}>No expenses yet. Add one above!</p>
          ) : (
            expenses.map(expense => (
              <div key={expense._id} style={styles.expenseItem}>
                <div>
                  <p style={styles.expenseTitle}>{expense.title}</p>
                  <p style={styles.expenseMeta}>{expense.category} • {new Date(expense.date).toLocaleDateString()}</p>
                </div>
                <div style={styles.expenseRight}>
                  <p style={styles.expenseAmount}>₹{expense.amount}</p>
                  <button style={styles.deleteBtn} onClick={() => handleDelete(expense._id)}>Delete</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', backgroundColor: '#0f0f1a', backgroundImage: 'radial-gradient(ellipse at top, #1a1a3e 0%, #0f0f1a 70%)' },
  header: { backgroundColor: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(255,255,255,0.1)', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 100 },
  headerTitle: { color: 'white', margin: 0, fontSize: '22px', letterSpacing: '0.5px' },
  headerRight: { display: 'flex', alignItems: 'center', gap: '16px' },
  welcome: { color: 'rgba(255,255,255,0.7)', fontSize: '14px' },
  logoutBtn: { padding: '8px 18px', backgroundColor: 'transparent', color: 'white', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '8px', cursor: 'pointer', fontSize: '14px' },
  content: { maxWidth: '800px', margin: '0 auto', padding: '32px 24px' },
  totalCard: { background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', borderRadius: '16px', padding: '32px', textAlign: 'center', marginBottom: '24px', boxShadow: '0 20px 60px rgba(79,70,229,0.4)' },
  totalLabel: { color: 'rgba(255,255,255,0.7)', margin: 0, fontSize: '14px', letterSpacing: '1px', textTransform: 'uppercase' },
  totalAmount: { color: 'white', fontSize: '56px', margin: '8px 0 0', fontWeight: '700', letterSpacing: '-1px' },
  card: { backgroundColor: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '24px', marginBottom: '24px' },
  cardTitle: { marginTop: 0, color: 'white', fontSize: '16px', fontWeight: '600' },
  input: { width: '100%', padding: '12px 16px', marginBottom: '12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', fontSize: '14px', boxSizing: 'border-box', backgroundColor: 'rgba(255,255,255,0.07)', color: 'white', outline: 'none' },
  button: { width: '100%', padding: '14px', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', color: 'white', border: 'none', borderRadius: '10px', fontSize: '16px', cursor: 'pointer', fontWeight: '600', letterSpacing: '0.5px' },
  expenseItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,0.07)' },
  expenseTitle: { margin: 0, fontWeight: '500', color: 'white' },
  expenseMeta: { margin: '4px 0 0', color: 'rgba(255,255,255,0.4)', fontSize: '13px' },
  expenseRight: { display: 'flex', alignItems: 'center', gap: '12px' },
  expenseAmount: { margin: 0, fontWeight: '600', color: '#a78bfa' },
  deleteBtn: { padding: '6px 14px', backgroundColor: 'rgba(239,68,68,0.2)', color: '#f87171', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' }
};
export default Dashboard;