import { useState, useEffect } from "react";
import Summary from "./Summary";
import formatCurrency from "./format";
import { apiFetch } from "./api";
import { AuthProvider, useAuth } from "./AuthContext";
import LoginPage from "./LoginPage";
import type { SummaryData, TransactionType, Transaction } from "./types";

function Dashboard() {
  const { logout } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [description, setDescription] = useState("");
  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [summary, setSummary] = useState<SummaryData>({
    income: 0,
    expense: 0,
    balance: 0,
  });

  useEffect(() => {
    loadTransactions();
    loadSummary();
  }, []);

  function loadTransactions() {
    apiFetch("/api/transactions")
      .then((res) => res.json())
      .then((data) => setTransactions(data));
  }

  function loadSummary() {
    apiFetch("/api/summary")
      .then((res) => res.json())
      .then((data) => setSummary(data));
  }

  function handleSubmit() {
    const amount_cents = Math.round(Number(amount) * 100);
    apiFetch("/api/transactions", {
      method: "POST",
      body: JSON.stringify({ type, amount_cents, description, date }),
    }).then(() => {
      loadTransactions();
      loadSummary();
      setDescription("");
      setAmount("");
      setDate("");
    });
  }

  return (
    <div>
      <h1>Finance App</h1>
      <button onClick={logout}>Sair</button>
      <input
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Descrição"
      />
      <input
        type="number"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder="Valor"
      />
      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />

      <select
        value={type}
        onChange={(e) => setType(e.target.value as TransactionType)}
      >
        <option value="expense">Saída</option>
        <option value="income">Entrada</option>
      </select>
      <button onClick={handleSubmit}>Salvar</button>
      <ul>
        {transactions.map((item) => (
          <li key={item.id}>
            {item.description} | {item.type === "expense" ? "-" : "+"}{" "}
            {formatCurrency(item.amount_cents)} | {item.date}
          </li>
        ))}
      </ul>
      <Summary
        income={summary.income}
        expense={summary.expense}
        balance={summary.balance}
      />
    </div>
  );
}

function AppRoutes() {
  const { token } = useAuth();
  return token ? <Dashboard /> : <LoginPage />;
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
