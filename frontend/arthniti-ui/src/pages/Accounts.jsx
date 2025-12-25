import React, { useState, useEffect } from "react";
import { Plus, CreditCard, Wallet, Landmark, Pencil, Trash2 } from "lucide-react";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Modal from "../components/ui/Modal";
import { getAccounts, createAccount, updateAccount, deleteAccount } from "../services/data.service";

const Accounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [deletingAccount, setDeletingAccount] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    type: "bank",
    balance: "0",
    accountNumber: ""
  });

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const data = await getAccounts();
      setAccounts(data);
    } catch (error) {
      console.error("Failed to fetch accounts", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError("");
  };

  const openAddModal = () => {
    setEditingAccount(null);
    setFormData({ name: "", type: "bank", balance: "0", accountNumber: "" });
    setError("");
    setIsModalOpen(true);
  };

  const openEditModal = (account) => {
    setEditingAccount(account);
    setFormData({
      name: account.name,
      type: account.type,
      balance: account.balance.toString(),
      accountNumber: account.accountNumber || ""
    });
    setError("");
    setIsModalOpen(true);
  };

  const openDeleteModal = (account) => {
    setDeletingAccount(account);
    setIsDeleteModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const payload = {
        ...formData,
        balance: parseFloat(formData.balance) || 0
      };

      if (editingAccount) {
        await updateAccount(editingAccount._id, payload);
      } else {
        await createAccount(payload);
      }

      setIsModalOpen(false);
      setFormData({ name: "", type: "bank", balance: "0", accountNumber: "" });
      setEditingAccount(null);
      fetchAccounts();
    } catch (error) {
      console.error("Failed to save account", error);
      setError(error.response?.data?.message || "Failed to save account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingAccount) return;
    setSubmitting(true);
    try {
      await deleteAccount(deletingAccount._id);
      setIsDeleteModalOpen(false);
      setDeletingAccount(null);
      fetchAccounts();
    } catch (error) {
      console.error("Failed to delete account", error);
      setError(error.response?.data?.message || "Failed to delete account.");
    } finally {
      setSubmitting(false);
    }
  };

  const getAccountStyle = (type) => {
    switch (type?.toLowerCase()) {
      case 'bank': return { icon: Landmark, color: 'from-slate-800 to-slate-900' };
      case 'cash': return { icon: Wallet, color: 'from-emerald-500 to-emerald-700' };
      case 'card': return { icon: CreditCard, color: 'from-purple-600 to-purple-800' };
      default: return { icon: Landmark, color: 'from-blue-600 to-blue-800' };
    }
  };

  const accountList = Array.isArray(accounts) ? accounts : [];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Accounts</h1>
          <p className="text-slate-500 mt-1">View and manage all your connected accounts.</p>
        </div>
        <Button onClick={openAddModal}>
          <Plus className="mr-2 h-5 w-5" />
          Add Account
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-20 text-slate-500">Loading accounts...</div>
      ) : accountList.length === 0 ? (
        <div className="text-center py-20 text-slate-500">No accounts found. Add one to get started!</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {accountList.map((acc) => {
            const { icon: Icon, color } = getAccountStyle(acc.type);
            return (
              <div key={acc._id} className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${color} p-6 shadow-xl group`}>
                <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-white opacity-10 blur-2xl" />
                <div className="absolute -bottom-6 -left-6 h-32 w-32 rounded-full bg-black opacity-10 blur-2xl" />

                {/* Action Buttons */}
                <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                  <button
                    onClick={() => openEditModal(acc)}
                    className="p-2 bg-white/20 backdrop-blur-md rounded-lg hover:bg-white/30 transition-colors"
                  >
                    <Pencil className="w-4 h-4 text-white" />
                  </button>
                  <button
                    onClick={() => openDeleteModal(acc)}
                    className="p-2 bg-red-500/80 backdrop-blur-md rounded-lg hover:bg-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4 text-white" />
                  </button>
                </div>

                <div className="relative z-10 flex h-full flex-col justify-between text-white space-y-8">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-white/70 text-sm font-medium capitalize">{acc.type}</p>
                      <h3 className="text-xl font-bold tracking-wide mt-1">{acc.name}</h3>
                    </div>
                    <div className="p-2 bg-white/10 backdrop-blur-md rounded-lg">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                  </div>

                  <div>
                    <p className="text-white/70 text-xs uppercase tracking-wider mb-1">Current Balance</p>
                    <p className={`text-3xl font-bold ${acc.balance < 0 ? 'text-red-300' : ''}`}>
                      {acc.balance < 0 ? '-' : ''}₹{Math.abs(acc.balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </p>
                  </div>

                  <div className="flex justify-between items-center text-white/80 text-sm">
                    <span>**** {acc.accountNumber ? String(acc.accountNumber).slice(-4) : '****'}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setError(""); }} title={editingAccount ? "Edit Account" : "Add Account"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Account Name</label>
            <Input
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="e.g. Main Checking"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Account Type</label>
            <select
              name="type"
              value={formData.type}
              onChange={handleInputChange}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-900 transition-all focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              <option value="bank">Bank</option>
              <option value="cash">Cash</option>
              <option value="card">Credit Card</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Balance (₹)</label>
            <Input
              name="balance"
              type="number"
              step="0.01"
              value={formData.balance}
              onChange={handleInputChange}
              placeholder="0.00"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Account Number (Optional)</label>
            <Input
              name="accountNumber"
              value={formData.accountNumber}
              onChange={handleInputChange}
              placeholder="Last 4 digits"
            />
          </div>
          {error && (
            <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm">
              {error}
            </div>
          )}
          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => { setIsModalOpen(false); setError(""); }} disabled={submitting}>Cancel</Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving..." : (editingAccount ? "Save Changes" : "Add Account")}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Delete Account">
        <div className="space-y-4">
          <p className="text-slate-600">
            Are you sure you want to delete <strong>{deletingAccount?.name}</strong>? This action cannot be undone.
          </p>
          {error && (
            <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm">
              {error}
            </div>
          )}
          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setIsDeleteModalOpen(false)} disabled={submitting}>Cancel</Button>
            <Button type="button" onClick={handleDelete} disabled={submitting} className="bg-red-600 hover:bg-red-700">
              {submitting ? "Deleting..." : "Delete Account"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Accounts;
