import React, { useState, useEffect } from "react";
import { Plus, AlertCircle, Trash2 } from "lucide-react";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Card from "../components/ui/Card";
import Modal from "../components/ui/Modal";
import { getBudgets, createBudget, getBudgetStatus, deleteBudget, getCategories } from "../services/data.service";

const Budgets = () => {
    const [budgets, setBudgets] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deletingBudget, setDeletingBudget] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
    const [formData, setFormData] = useState({
        categoryId: "",
        limit: "",
        month: new Date().toISOString().slice(0, 7)
    });

    useEffect(() => {
        fetchBudgets();
        fetchCategories();
    }, [selectedMonth]);

    const fetchBudgets = async () => {
        try {
            setLoading(true);
            const data = await getBudgetStatus(selectedMonth);
            setBudgets(data);
        } catch (error) {
            console.error("Failed to fetch budgets", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const data = await getCategories();
            // Only show expense categories for budgets
            setCategories((data || []).filter(cat => cat.type === 'expense'));
        } catch (error) {
            console.error("Failed to fetch categories", error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setError("");
    };

    const openDeleteModal = (budget) => {
        setDeletingBudget(budget);
        setIsDeleteModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError("");
        try {
            await createBudget({
                ...formData,
                limit: parseFloat(formData.limit) || 0
            });
            setIsModalOpen(false);
            setFormData({
                categoryId: "",
                limit: "",
                month: selectedMonth
            });
            fetchBudgets();
        } catch (error) {
            console.error("Failed to create budget", error);
            setError(error.response?.data?.message || "Failed to create budget. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!deletingBudget) return;
        setSubmitting(true);
        try {
            await deleteBudget(deletingBudget._id);
            setIsDeleteModalOpen(false);
            setDeletingBudget(null);
            fetchBudgets();
        } catch (error) {
            console.error("Failed to delete budget", error);
            setError(error.response?.data?.message || "Failed to delete budget.");
        } finally {
            setSubmitting(false);
        }
    };

    const budgetList = Array.isArray(budgets) ? budgets : [];

    // Get categories that don't have budgets yet for this month
    const availableCategories = categories.filter(cat =>
        !budgetList.find(b => b.categoryId?.toString() === cat._id?.toString())
    );

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Budgets</h1>
                    <p className="text-slate-500 mt-1">Set limits and track your spending goals.</p>
                </div>
                <div className="flex gap-3">
                    <input
                        type="month"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-900 transition-all focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                    />
                    <Button onClick={() => { setFormData(prev => ({ ...prev, month: selectedMonth })); setIsModalOpen(true); }}>
                        <Plus className="mr-2 h-5 w-5" />
                        Create Budget
                    </Button>
                </div>
            </div>

            {loading ? (
                <div className="text-center py-20 text-slate-500">Loading budgets...</div>
            ) : budgetList.length === 0 ? (
                <div className="text-center py-20 text-slate-500">
                    No budgets set for {selectedMonth}. Create one to track expenses!
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {budgetList.map((budget, index) => {
                        const spent = budget.spent || 0;
                        const limit = budget.budget || 0;
                        const percentage = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
                        const isOverBudget = spent > limit;
                        const colors = ['bg-orange-500', 'bg-blue-500', 'bg-purple-500', 'bg-pink-500', 'bg-cyan-500', 'bg-yellow-500'];
                        const color = colors[index % colors.length];

                        return (
                            <Card key={budget._id || index} className="p-6 group relative">
                                {/* Delete Button */}
                                {budget._id && (
                                    <button
                                        onClick={() => openDeleteModal(budget)}
                                        className="absolute top-4 right-4 p-2 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                )}

                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900">{budget.category || "Uncategorized"}</h3>
                                        <p className="text-slate-500 text-sm">{budget.month || selectedMonth}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className={`text-lg font-bold ${isOverBudget ? 'text-red-500' : 'text-slate-900'}`}>
                                            ₹{spent.toLocaleString()}
                                        </span>
                                        <span className="text-slate-400 text-sm"> / ₹{limit.toLocaleString()}</span>
                                    </div>
                                </div>

                                <div className="relative h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                                    <div
                                        className={`absolute left-0 top-0 h-full rounded-full transition-all duration-500 ${isOverBudget ? 'bg-red-500' : color}`}
                                        style={{ width: `${percentage}%` }}
                                    />
                                </div>

                                <div className="mt-4 flex items-center justify-between text-sm">
                                    <span className="text-slate-500">{percentage.toFixed(0)}% Used</span>
                                    {isOverBudget ? (
                                        <div className="flex items-center text-red-500 font-medium">
                                            <AlertCircle className="w-4 h-4 mr-1" />
                                            Over by ₹{(spent - limit).toLocaleString()}
                                        </div>
                                    ) : (
                                        <span className="text-emerald-600 font-medium">₹{(limit - spent).toLocaleString()} remaining</span>
                                    )}
                                </div>
                            </Card>
                        );
                    })}
                </div>
            )}

            {/* Create Budget Modal */}
            <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setError(""); }} title="Create Budget">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                        <select
                            name="categoryId"
                            value={formData.categoryId}
                            onChange={handleInputChange}
                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-900 transition-all focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                            required
                        >
                            <option value="">Select Category</option>
                            {availableCategories.map(cat => (
                                <option key={cat._id} value={cat._id}>{cat.name}</option>
                            ))}
                        </select>
                        {availableCategories.length === 0 && (
                            <p className="text-xs text-amber-600 mt-1">All expense categories already have budgets for this month.</p>
                        )}
                    </div>
                    <div className="flex gap-4">
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Limit Amount (₹)</label>
                            <Input
                                name="limit"
                                type="number"
                                step="0.01"
                                value={formData.limit}
                                onChange={handleInputChange}
                                placeholder="10000"
                                required
                            />
                        </div>
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Month</label>
                            <Input
                                name="month"
                                type="month"
                                value={formData.month}
                                onChange={handleInputChange}
                                required
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm">
                            {error}
                        </div>
                    )}
                    <div className="pt-4 flex justify-end gap-3">
                        <Button type="button" variant="ghost" onClick={() => { setIsModalOpen(false); setError(""); }} disabled={submitting}>Cancel</Button>
                        <Button type="submit" disabled={submitting || availableCategories.length === 0}>
                            {submitting ? "Creating..." : "Set Budget"}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Delete Budget">
                <div className="space-y-4">
                    <p className="text-slate-600">
                        Are you sure you want to delete the budget for <strong>{deletingBudget?.category}</strong>?
                    </p>
                    {error && (
                        <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm">
                            {error}
                        </div>
                    )}
                    <div className="pt-4 flex justify-end gap-3">
                        <Button type="button" variant="ghost" onClick={() => setIsDeleteModalOpen(false)} disabled={submitting}>Cancel</Button>
                        <Button type="button" onClick={handleDelete} disabled={submitting} className="bg-red-600 hover:bg-red-700">
                            {submitting ? "Deleting..." : "Delete Budget"}
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default Budgets;
