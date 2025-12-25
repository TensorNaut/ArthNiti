import React, { useState, useEffect, useRef } from "react";
import { Search, Filter, Plus, Pencil, Trash2, ArrowUpRight, ArrowDownLeft, Download, Upload } from "lucide-react";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Card from "../components/ui/Card";
import Modal from "../components/ui/Modal";
import { getTransactions, createTransaction, updateTransaction, deleteTransaction, getCategories, getAccounts, exportTransactionsCSV, importTransactionsCSV } from "../services/data.service";

const Transactions = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [deletingTransaction, setDeletingTransaction] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [importResult, setImportResult] = useState(null);
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    note: "",
    amount: "",
    type: "expense",
    categoryId: "",
    accountId: "",
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchTransactions();
    fetchCategories();
    fetchAccounts();
  }, []);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const data = await getTransactions();
      setTransactions(data);
    } catch (error) {
      console.error("Failed to fetch transactions", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data || []);
    } catch (error) {
      console.error("Failed to fetch categories", error);
    }
  };

  const fetchAccounts = async () => {
    try {
      const data = await getAccounts();
      setAccounts(data || []);
    } catch (error) {
      console.error("Failed to fetch accounts", error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError("");
  };

  const openAddModal = () => {
    setEditingTransaction(null);
    setFormData({
      note: "",
      amount: "",
      type: "expense",
      categoryId: "",
      accountId: "",
      date: new Date().toISOString().split('T')[0]
    });
    setError("");
    setIsModalOpen(true);
  };

  const openEditModal = (tx) => {
    setEditingTransaction(tx);
    setFormData({
      note: tx.note || "",
      amount: tx.amount.toString(),
      type: tx.type,
      categoryId: tx.categoryId?._id || tx.categoryId || "",
      accountId: tx.accountId?._id || tx.accountId || "",
      date: tx.date ? new Date(tx.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
    });
    setError("");
    setIsModalOpen(true);
  };

  const openDeleteModal = (tx) => {
    setDeletingTransaction(tx);
    setIsDeleteModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const payload = {
        ...formData,
        amount: parseFloat(formData.amount) || 0
      };

      if (editingTransaction) {
        await updateTransaction(editingTransaction._id, payload);
      } else {
        await createTransaction(payload);
      }

      setIsModalOpen(false);
      setFormData({
        note: "",
        amount: "",
        type: "expense",
        categoryId: "",
        accountId: "",
        date: new Date().toISOString().split('T')[0]
      });
      setEditingTransaction(null);
      fetchTransactions();
    } catch (error) {
      console.error("Failed to save transaction", error);
      setError(error.response?.data?.message || "Failed to save transaction. Please check your inputs.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingTransaction) return;
    setSubmitting(true);
    try {
      await deleteTransaction(deletingTransaction._id);
      setIsDeleteModalOpen(false);
      setDeletingTransaction(null);
      fetchTransactions();
    } catch (error) {
      console.error("Failed to delete transaction", error);
      setError(error.response?.data?.message || "Failed to delete transaction.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleExport = async () => {
    try {
      const blob = await exportTransactionsCSV();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'transactions.csv';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Failed to export transactions", error);
      setError("Failed to export transactions.");
    }
  };

  const handleImportClick = () => {
    setImportResult(null);
    setIsImportModalOpen(true);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        setSubmitting(true);
        const csvData = event.target.result;
        const result = await importTransactionsCSV(csvData);
        setImportResult(result);
        fetchTransactions();
      } catch (error) {
        console.error("Failed to import transactions", error);
        setImportResult({ message: error.response?.data?.message || "Import failed", success: 0, failed: 0 });
      } finally {
        setSubmitting(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  const transactionList = Array.isArray(transactions) ? transactions : [];

  // Filter transactions based on search
  const filteredTransactions = transactionList.filter(tx =>
    (tx.note || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (tx.category?.name || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filter categories based on selected type
  const filteredCategories = categories.filter(cat => cat.type === formData.type);

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Transactions</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage and track your financial activity.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport} title="Export to CSV">
            <Download className="mr-2 h-5 w-5" />
            Export
          </Button>
          <Button variant="outline" onClick={handleImportClick} title="Import from CSV">
            <Upload className="mr-2 h-5 w-5" />
            Import
          </Button>
          <Button onClick={openAddModal}>
            <Plus className="mr-2 h-5 w-5" />
            Add Transaction
          </Button>
        </div>
      </div>

      <Card className="p-6">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1">
            <Input
              placeholder="Search transactions..."
              icon={<Search className="h-5 w-5" />}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="sm:w-auto">
              <Filter className="mr-2 h-4 w-4" />
              Filter
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="text-center py-10 text-slate-500 dark:text-slate-400">Loading transactions...</div>
          ) : filteredTransactions.length === 0 ? (
            <div className="text-center py-10 text-slate-500 dark:text-slate-400">
              {searchTerm ? "No transactions match your search." : "No transactions found."}
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-700 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="pb-3 pl-4">Transaction</th>
                  <th className="pb-3">Category</th>
                  <th className="pb-3">Account</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3 text-right">Amount</th>
                  <th className="pb-3 text-right pr-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {filteredTransactions.map((tx) => (
                  <tr key={tx._id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-700/50 transition-colors">
                    <td className="py-4 pl-4">
                      <div className="flex items-center gap-3">
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center ${tx.type === 'income' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'}`}>
                          {tx.type === 'income' ? <ArrowDownLeft className="h-5 w-5" /> : <ArrowUpRight className="h-5 w-5" />}
                        </div>
                        <span className="font-medium text-slate-900 dark:text-white">{tx.note || "Untitled"}</span>
                      </div>
                    </td>
                    <td className="py-4">
                      <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-700 px-2.5 py-0.5 text-xs font-medium text-slate-800 dark:text-slate-200">
                        {tx.categoryId?.name || 'Uncategorized'}
                      </span>
                    </td>
                    <td className="py-4 text-sm text-slate-600 dark:text-slate-400">
                      {tx.accountId?.name || 'Unknown'}
                    </td>
                    <td className="py-4 text-sm text-slate-500 dark:text-slate-400">{new Date(tx.date).toLocaleDateString()}</td>
                    <td className="py-4 text-right font-medium">
                      <span className={tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}>
                        {tx.type === 'income' ? '+' : '-'}₹{Math.abs(tx.amount).toFixed(2)}
                      </span>
                    </td>
                    <td className="py-4 text-right pr-4">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => openEditModal(tx)}
                          className="p-2 text-slate-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => openDeleteModal(tx)}
                          className="p-2 text-slate-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Add/Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setError(""); }} title={editingTransaction ? "Edit Transaction" : "Add Transaction"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
            <Input
              name="note"
              value={formData.note}
              onChange={handleInputChange}
              placeholder="e.g. Grocery Shopping"
              required
            />
          </div>
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Amount (₹)</label>
              <Input
                name="amount"
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={handleInputChange}
                placeholder="0.00"
                required
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Type</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleInputChange}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 px-4 py-2.5 text-slate-900 dark:text-white transition-all focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Category</label>
              <select
                name="categoryId"
                value={formData.categoryId}
                onChange={handleInputChange}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 px-4 py-2.5 text-slate-900 dark:text-white transition-all focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                required
              >
                <option value="">Select Category</option>
                {filteredCategories.map(cat => (
                  <option key={cat._id} value={cat._id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Account</label>
              <select
                name="accountId"
                value={formData.accountId}
                onChange={handleInputChange}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 px-4 py-2.5 text-slate-900 dark:text-white transition-all focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                required
              >
                <option value="">Select Account</option>
                {accounts.map(acc => (
                  <option key={acc._id} value={acc._id}>{acc.name} ({acc.type})</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Date</label>
            <Input
              name="date"
              type="date"
              value={formData.date}
              onChange={handleInputChange}
              required
            />
          </div>
          {error && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm">
              {error}
            </div>
          )}
          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => { setIsModalOpen(false); setError(""); }} disabled={submitting}>Cancel</Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving..." : (editingTransaction ? "Save Changes" : "Add Transaction")}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Delete Transaction">
        <div className="space-y-4">
          <p className="text-slate-600 dark:text-slate-400">
            Are you sure you want to delete this transaction? This will also revert the account balance change.
          </p>
          {error && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm">
              {error}
            </div>
          )}
          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setIsDeleteModalOpen(false)} disabled={submitting}>Cancel</Button>
            <Button type="button" onClick={handleDelete} disabled={submitting} className="bg-red-600 hover:bg-red-700">
              {submitting ? "Deleting..." : "Delete Transaction"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Import Modal */}
      <Modal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} title="Import Transactions">
        <div className="space-y-4">
          <p className="text-slate-600 dark:text-slate-400">
            Upload a CSV file with the following columns: Date, Description, Category, Account, Type, Amount
          </p>
          <div className="border-2 border-dashed border-slate-200 dark:border-slate-600 rounded-xl p-8 text-center">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="hidden"
              id="csv-upload"
            />
            <label htmlFor="csv-upload" className="cursor-pointer">
              <Upload className="mx-auto h-12 w-12 text-slate-400 dark:text-slate-500 mb-4" />
              <p className="text-slate-600 dark:text-slate-400 mb-2">Click to upload or drag and drop</p>
              <p className="text-sm text-slate-400 dark:text-slate-500">CSV files only</p>
            </label>
          </div>
          {submitting && (
            <div className="text-center text-slate-500 dark:text-slate-400">Processing...</div>
          )}
          {importResult && (
            <div className={`p-4 rounded-lg ${importResult.success > 0 ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400'}`}>
              <p className="font-medium">{importResult.message}</p>
              {importResult.errors && importResult.errors.length > 0 && (
                <ul className="mt-2 text-sm list-disc list-inside">
                  {importResult.errors.slice(0, 5).map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                  {importResult.errors.length > 5 && (
                    <li>...and {importResult.errors.length - 5} more errors</li>
                  )}
                </ul>
              )}
            </div>
          )}
          <div className="pt-4 flex justify-end">
            <Button type="button" variant="ghost" onClick={() => setIsImportModalOpen(false)}>Close</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Transactions;
